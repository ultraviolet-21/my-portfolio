import { Link } from 'react-router-dom';

const Resources = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">Leetcode Solutions</h1>
        <p className="text-gray-900 mb-6">Here you can find my written solutions and explanations for various Leetcode problems.</p>
        <ul className="list-disc list-inside text-gray-500 text-left mb-6">
          <li>Minimum Path Sum (#64) - <a href="https://leetcode.com/problems/minimum-path-sum/solutions/7631318/min-path-sum-solution-by-q9gnj9auda-uw8h/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Reverse Linked List II (#92) - <a href="https://leetcode.com/problems/reverse-linked-list-ii/solutions/7648628/reverse-linked-list-ii-solution-by-q9gnj-rf8s/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Number of Provinces (#547) - <a href="https://leetcode.com/problems/number-of-provinces/solutions/8390756/number-of-provinces-solution-by-q9gnj9au-fkpu/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Number of Enclaves (#1020) - <a href="https://leetcode.com/problems/number-of-enclaves/solutions/8390760/number-of-enclaves-solution-by-q9gnj9au-1o84/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Linked List Random Node (#382) - <a href="https://leetcode.com/problems/linked-list-random-node/solutions/8446157/random-node-solution-by-q9gnj9auda-njez/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Word Break (#139) - <a href="https://leetcode.com/problems/word-break/solutions/8447944/word-break-dp-solution-by-q9gnj9auda-1r6l/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Best Time to Buy and Sell Stock (#121) - <a href="https://leetcode.com/problems/best-time-to-buy-and-sell-stock/solutions/8486785/stock-dp-solution-by-q9gnj9auda-uvhb/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
          <li>Maximum Alternating Sum of Squares (#3727) - <a href="https://leetcode.com/problems/maximum-alternating-sum-of-squares/solutions/8571149/max-alternating-sum-of-squares-solution-myi4z/" className="text-blue-500 hover:text-blue-700 underline">Solution</a></li>
        </ul>
      </section>

      <section>
        <h2 className="text-4xl font-bold mb-4 text-gray-900">System Design Examples</h2>
        <p className="text-gray-900 mb-6">Explore examples of system design concepts and architectures.</p>
        <Link
          to="/resources/social-media"
          className="block p-6 bg-slate-900 border border-slate-800 rounded-xl shadow-lg hover:border-cyan-400 transition-colors text-left"
        >
          <h3 className="text-2xl font-semibold mb-2 text-white">Social Media Platform</h3>
          <p className="text-slate-400">A walkthrough of the architecture, feed delivery, and trade-offs for a social media platform.</p>
        </Link>
      </section>
    </div>
  );
};

export default Resources;