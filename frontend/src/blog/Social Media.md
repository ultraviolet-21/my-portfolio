

This is a walkthrough of a possible system design question. It will cover the high-level architecture of the system, several key pieces, and trade-offs to consider. This is a simplified version of a real-world system you are familiar with.

**Prompt:** Design a new social media platform. Users can follow other users or join communities. Once a user follows someone or joins a community, their posts show up in their feed. Users in a community can post to that community. Let's design this system.

**Questions to ask:** In a system design interview, the candidate is expected to ask clarifying questions to obtain a clearer understanding of the problem. Here are some relevant questions, and how they’ll be answered for the purposes of this problem:

- How many daily active users and concurrent users will there be? Assume around 10 million daily active users. Peak concurrency is approximately 15% of DAU.
- In what form is the data? And how much data is uploaded per day? Posts can contain text, images, and short video clips. Assume no live-streaming. 50% contain an image and some text (200 KB), 25% contain text only (500 bytes), and 25% contain short video (1 MB). Assuming 10,000 posts per day, a total of 3.5 GB is uploaded.
- How read-heavy will this be? Consider how many times a day a user opens the app, and how many posts the user views every day. We established there are 10,000 posts every day. With 10 million daily active users, and the average user viewing 100 posts in a day (or 100 posts appearing in the average user’s feed), the read-write ratio is 100,000:1.
- How large can communities be? This is similar to the hub and spoke model. Most communities are small (a few hundred members), but some can be very large, with millions of members (communities relating to a popular celebrity or event). Communities are public by default, and anyone can join.

Creating a post and loading a field will be separate **microservices.** 

### High-Level System Architecture

```mermaid
flowchart TD
    U[User / Client]

    LB[Load Balancer]
    PS[Post Service]
    FS[Feed Service]

    Q[Job Queue]
    FW[Fanout Workers]
    BFW[Background Fetch Workers]

    PDB[(Posts Database)]
    CS[(Cloud Storage)]
    GDB[(User-Graph Database)]
    R[(Redis Feed Cache)]

    U -->|Create Post| LB
    LB --> PS

    PS -->|Store metadata| PDB
    PS -->|Store media| CS
    PS -->|Enqueue post ID| Q

    Q --> FW
    FW -->|Read followers / members| GDB
    FW -->|Write post entries| R

    GDB -->|Followees and communities| BFW
    BFW -->|Fetch recent posts| PDB
    BFW -->|Merge into feed caches| R

    U -->|Load Feed| LB
    LB --> FS
    FS -->|Read sorted feed entries| R
    FS -->|Return feed| U

    U -->|Open individual post| LB
    LB --> PS
    PS -->|Retrieve metadata / counts| PDB
    PS -->|Retrieve media| CS

    classDef storage fill:#e8f0fe,stroke:#4285f4,color:#174ea6
    classDef service fill:#e8f5e9,stroke:#43a047,color:#1b5e20
    classDef worker fill:#fff3e0,stroke:#fb8c00,color:#8a4b08

    class PDB,CS,GDB,R storage
    class PS,FS,LB service
    class FW,BFW,Q worker
```


### Creating a Post

A client submits a post through a REST API to the post service, which writes it to the posts DB and cloud storage, then places the post ID/ corresponding job on a queue. This decouples post creation from feed delivery, so the API can return immediately without waiting on downstream work.

Post metadata (creator, community, timestamp, live like/ comment count) is stored in the posts DB. This database also contains a pointer to the location in the cloud where the media (text, image, or video) is stored. The media will be stored in the cloud to allow data flexibility.

### Loading a Feed

A user-graph DB maps followers to followees and to communities, and posts from these will be displayed in the user’s feed. Specifically, posts will end up in the user’s Redis sorted set (mechanism discussed later), and the feed service reads directly from this. Posts will be sorted according to timestamp, with the latest shown first. Entries in the sorted set are denormalized, so no posts DB or cloud lookup is needed to render the feed. However, when the user opens an individual post, the like count and media is read from the posts DB and the cloud, respectively.

### Distribution/ Fanout

It’s also important to consider how the posts will end up in each user’s sorted set. A hybrid push-pull system can be used. For followees and communities below 100,000 followers, fan-out worker threads pull the job off the queue, split it into batches of 1,000 followers, and write a denormalized copy of the post (metadata including timestamp, text, media pointer) directly into each follower’s sorted set. Entries will be keyed by timestamp. 

The system will have approximately 500,000 fan-out workers, which will divide these jobs amongst them. One single post should not be able to consume more than 20% of the worker fleet’s capacity. Therefore, accounts above the 100,000 follower threshold will not have their posts pushed to user feeds as it is inefficient for large tasks. Not all followers need to see the posts immediately, so posts can be pulled asynchronously. So for accounts and communities above 100,000 followers, the background fetch workers periodically pull recent posts and merge them into follower caches on a cycle that normally runs every 2-5 minutes. 

### Hybrid Push-Pull Fanout Architecture

```mermaid
flowchart TD
    A[New Post Created] --> B[Job Queue]
    B --> C[Fanout Worker]

    C --> D{Number of Followers / Members}

    D -->|Below 100,000| E[Push Strategy]
    D -->|100,000 or More| F[Pull Strategy]

    subgraph PUSH["Push: Small and Medium Accounts / Communities"]
        E --> G[Split Followers into Batches of 1,000]
        G --> H[Write Denormalized Post Entries]
        H --> I[(Redis Feed Caches)]
    end

    subgraph PULL["Pull: Large Accounts / Communities"]
        F --> J[Background Fetch Workers]
        J --> K[Periodically Fetch Recent Posts]
        K --> L[Merge Posts into Follower Caches]
        L --> I
    end

    I --> M[Feed Service]
    M --> N[User Feed]

    O[Engagement Spike Detector] --> P{Engagement Above Baseline?}
    P -->|Yes| Q[Shorten Fetch Interval to 1 Minute]
    P -->|No| R[Normal Fetch Interval: 2-5 Minutes]

    Q --> J
    R --> J

    classDef push fill:#e8f5e9,stroke:#43a047,color:#1b5e20
    classDef pull fill:#e8f0fe,stroke:#4285f4,color:#174ea6
    classDef decision fill:#fff3e0,stroke:#fb8c00,color:#8a4b08

    class E,G,H push
    class F,J,K,L pull
    class D,P decision
```


### Handling Load Spikes

A load balancer will distribute all incoming traffic across multiple application servers. A round-robin algorithm will send requests to servers sequentially. This may be a weighted version of round-robin, so that more traffic can be sent to more powerful servers. Furthermore, new servers can be added if traffic grows.

During major events, such as celebrity announcements, sporting events, and elections, the number of active users on the platform, and in a given community, will spike. A detector tracks engagement per community against its own historical baseline using time-bucketed counters. When a community's engagement spikes well above baseline, its fetch interval shortens (i.e. 1 minute) so a large community's content doesn't go stale during a high-traffic event.

Incoming post jobs are placed on a weighted fair queue with three tiers, small, medium, and large, in a fixed rotation of small-small-medium-medium-large so that a few oversized jobs can't stall smaller ones. Within the large tier, jobs are additionally ordered by engagement score, accounting for the scenario outlined above. The fleet can also autoscale, though the threshold and the 20%-capacity rule assume a baseline fleet size and would need to be revisited if the fleet grows.

### Fault Tolerance

A worker thread may crash in the middle of a fan-out job, and the job would need to resume where it left off. Each fan-out job can be split into idempotent batches, so a batch can be safely retried without producing duplicate feed entries. A separate record tracks which batches of a job remain incomplete, so a crashed worker's job can resume from where it left off instead of restarting or silently dropping followers.

### Trade-offs 

The posts are ordered according to timestamp only, while most social media platforms use a blend of recency and engagement. This trades some feed relevance for simplicity. Furthermore, like and comment counts are cached and allowed eventual consistency rather than kept strongly consistent. This avoids a database round-trip on every read.
