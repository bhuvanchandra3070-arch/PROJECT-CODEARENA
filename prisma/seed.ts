import { PrismaClient, ProblemDifficulty, ProgrammingLanguage, AchievementRarity } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SEED_PROBLEMS = [
  {
    code: 'CA-101',
    slug: 'two-sum-indices',
    title: 'Neon Pair Sum',
    summary: 'Read n, target, and n integers; print the two 0-based indices whose values sum to target.',
    description:
      'Given an integer array of energy node signals and a target value, find the two distinct 0-based indices `i < j` such that `signals[i] + signals[j] == target`. Print them separated by a single space. Exactly one valid pair is guaranteed to exist.',
    difficulty: ProblemDifficulty.EASY,
    inputFormat: 'Line 1: two integers n and target.\nLine 2: n space-separated integers.',
    outputFormat: 'Two space-separated indices i j (with i < j).',
    constraints: ['2 <= n <= 10^5', '-10^9 <= signals[i], target <= 10^9', 'O(n) time expected.'],
    examplesJson: [
      { input: '4 9\n2 7 11 15', output: '0 1', explanation: 'signals[0] + signals[1] = 2 + 7 = 9.' },
      { input: '3 6\n3 2 4', output: '1 2' },
    ],
    tags: ['Arrays', 'Hash Map'],
    xpReward: 40,
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    editorial: 'Store each visited number and its index in a hash map. For each value x, check if (target - x) already exists in the map.',
    starterCodeJson: {
      PYTHON: `import sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n, target = data[0], data[1]\n    nums = data[2:2 + n]\n    seen: dict[int, int] = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            print(seen[need], i)\n            return\n        seen[x] = i\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n;\n    long long target;\n    if (!(cin >> n >> target)) return 0;\n    unordered_map<long long, int> seen;\n    for (int i = 0; i < n; ++i) {\n        long long x;\n        cin >> x;\n        auto it = seen.find(target - x);\n        if (it != seen.end()) {\n            cout << it->second << ' ' << i << '\\n';\n            return 0;\n        }\n        seen[x] = i;\n    }\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        int n = Integer.parseInt(st.nextToken());\n        long target = Long.parseLong(st.nextToken());\n        st = new StringTokenizer(br.readLine());\n        Map<Long, Integer> seen = new HashMap<>();\n        for (int i = 0; i < n; i++) {\n            long x = Long.parseLong(st.nextToken());\n            if (seen.containsKey(target - x)) {\n                System.out.println(seen.get(target - x) + " " + i);\n                return;\n            }\n            seen.put(x, i);\n        }\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '4 9\n2 7 11 15\n', expectedOutput: '0 1', isHidden: false },
      { label: 'Sample 2', input: '3 6\n3 2 4\n', expectedOutput: '1 2', isHidden: false },
      { label: 'Duplicates', input: '2 6\n3 3\n', expectedOutput: '0 1', isHidden: true },
      { label: 'Negative Values', input: '5 -8\n-1 -2 -3 -4 -5\n', expectedOutput: '2 4', isHidden: true },
      { label: 'Large Numbers', input: '4 1000000000\n500000000 123 -99 500000000\n', expectedOutput: '0 3', isHidden: true },
    ],
  },
  {
    code: 'CA-114',
    slug: 'balanced-bracket-stream',
    title: 'Balanced Bracket Stream',
    summary: 'Determine whether a delimiter stream of (), [], and {} is properly balanced.',
    description:
      'A cyber-link protocol sends a single string composed only of `(`, `)`, `[`, `]`, `{`, and `}`. Print `YES` if every opening bracket is matched by the same closing bracket in valid LIFO order, otherwise print `NO`.',
    difficulty: ProblemDifficulty.EASY,
    inputFormat: 'A single line containing the bracket string s.',
    outputFormat: 'Print YES or NO.',
    constraints: ['1 <= |s| <= 2 * 10^5', 'Characters are strictly from ()[]{}.'],
    examplesJson: [
      { input: '({[]})', output: 'YES' },
      { input: '([)]', output: 'NO' },
    ],
    tags: ['Stack', 'Strings'],
    xpReward: 40,
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    editorial: 'Use a stack. Push opening brackets, and on every closing bracket verify the top matches before popping. At the end, the stack must be empty.',
    starterCodeJson: {
      PYTHON: `import sys\n\ndef solve() -> None:\n    s = sys.stdin.read().strip()\n    stack: list[str] = []\n    pairs = {')': '(', ']': '[', '}': '{'}\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                print("NO")\n                return\n        else:\n            stack.append(ch)\n    print("YES" if not stack else "NO")\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s;\n    if (!(cin >> s)) return 0;\n    stack<char> st;\n    for (char c : s) {\n        if (c == '(' || c == '[' || c == '{') st.push(c);\n        else {\n            if (st.empty()) { cout << "NO\\n"; return 0; }\n            char t = st.top(); st.pop();\n            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) {\n                cout << "NO\\n"; return 0;\n            }\n        }\n    }\n    cout << (st.empty() ? "YES\\n" : "NO\\n");\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String s = br.readLine().trim();\n        Deque<Character> st = new ArrayDeque<>();\n        Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');\n        for (char c : s.toCharArray()) {\n            if (pairs.containsKey(c)) {\n                if (st.isEmpty() || st.pop() != pairs.get(c)) {\n                    System.out.println("NO");\n                    return;\n                }\n            } else st.push(c);\n        }\n        System.out.println(st.isEmpty() ? "YES" : "NO");\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '({[]})\n', expectedOutput: 'YES', isHidden: false },
      { label: 'Sample 2', input: '([)]\n', expectedOutput: 'NO', isHidden: false },
      { label: 'Unclosed', input: '((({{\n', expectedOutput: 'NO', isHidden: true },
      { label: 'Closing First', input: ')([]\n', expectedOutput: 'NO', isHidden: true },
      { label: 'Nested Deep', input: '{[()()]}([{}])\n', expectedOutput: 'YES', isHidden: true },
    ],
  },
  {
    code: 'CA-138',
    slug: 'dominant-frequency-packet',
    title: 'Dominant Frequency Packet',
    summary: 'Identify the packet ID occurring strictly more than n / 2 times in O(1) space.',
    description:
      'Given `n` packet IDs where one ID is guaranteed to appear strictly more than `n / 2` times, output that dominant packet ID.',
    difficulty: ProblemDifficulty.EASY,
    inputFormat: 'Line 1: integer n.\nLine 2: n space-separated integers.',
    outputFormat: 'A single integer — the majority packet ID.',
    constraints: ['1 <= n <= 2 * 10^5', '-10^9 <= a[i] <= 10^9'],
    examplesJson: [
      { input: '7\n2 2 1 1 1 2 2', output: '2' },
    ],
    tags: ['Arrays', 'Greedy'],
    xpReward: 40,
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    editorial: 'Use Boyer–Moore majority vote to track a candidate and balance counter in O(n) time and O(1) space.',
    starterCodeJson: {
      PYTHON: `import sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    cand = count = 0\n    for x in data[1:1 + n]:\n        if count == 0:\n            cand = x\n        count += 1 if x == cand else -1\n    print(cand)\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n; if (!(cin >> n)) return 0;\n    long long cand = 0; int count = 0;\n    for (int i = 0; i < n; ++i) {\n        long long x; cin >> x;\n        if (count == 0) cand = x;\n        count += (x == cand) ? 1 : -1;\n    }\n    cout << cand << '\\n';\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        int n = Integer.parseInt(br.readLine().trim());\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        long cand = 0; int count = 0;\n        for (int i = 0; i < n; i++) {\n            long x = Long.parseLong(st.nextToken());\n            if (count == 0) cand = x;\n            count += (x == cand) ? 1 : -1;\n        }\n        System.out.println(cand);\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '7\n2 2 1 1 1 2 2\n', expectedOutput: '2', isHidden: false },
      { label: 'Single Element', input: '1\n42\n', expectedOutput: '42', isHidden: true },
      { label: 'Negative Majority', input: '5\n-5 3 -5 -5 1\n', expectedOutput: '-5', isHidden: true },
    ],
  },
  {
    code: 'CA-204',
    slug: 'quantum-sliding-window-max',
    title: 'Quantum Sliding Window Max',
    summary: 'Output the maximum amplitude inside every contiguous window of width k.',
    description:
      'Given an array of `n` integers and window size `k`, print the maximum value for each contiguous subarray of length `k` from left to right.',
    difficulty: ProblemDifficulty.MEDIUM,
    inputFormat: 'Line 1: two integers n and k.\nLine 2: n space-separated integers.',
    outputFormat: 'n - k + 1 space-separated integers.',
    constraints: ['1 <= k <= n <= 10^5', '-10^9 <= a[i] <= 10^9'],
    examplesJson: [
      { input: '8 3\n1 3 -1 -3 5 3 6 7', output: '3 3 5 5 6 7' },
    ],
    tags: ['Arrays', 'Sliding Window', 'Heap'],
    xpReward: 80,
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    editorial: 'Maintain a monotonic decreasing deque of indices. The front always holds the maximum for the active window in O(n) total time.',
    starterCodeJson: {
      PYTHON: `from collections import deque\nimport sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n, k = data[0], data[1]\n    nums = data[2:2 + n]\n    dq: deque[int] = deque()\n    out: list[str] = []\n    for i, x in enumerate(nums):\n        while dq and dq[0] <= i - k:\n            dq.popleft()\n        while dq and nums[dq[-1]] <= x:\n            dq.pop()\n        dq.append(i)\n        if i >= k - 1:\n            out.append(str(nums[dq[0]]))\n    print(" ".join(out))\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <vector>\n#include <deque>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, k; if (!(cin >> n >> k)) return 0;\n    vector<long long> a(n);\n    for (int i = 0; i < n; ++i) cin >> a[i];\n    deque<int> dq;\n    for (int i = 0; i < n; ++i) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) {\n            if (i > k - 1) cout << ' ';\n            cout << a[dq.front()];\n        }\n    }\n    cout << '\\n';\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        int n = Integer.parseInt(st.nextToken());\n        int k = Integer.parseInt(st.nextToken());\n        long[] a = new long[n];\n        st = new StringTokenizer(br.readLine());\n        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());\n        Deque<Integer> dq = new ArrayDeque<>();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();\n            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();\n            dq.offerLast(i);\n            if (i >= k - 1) {\n                if (sb.length() > 0) sb.append(' ');\n                sb.append(a[dq.peekFirst()]);\n            }\n        }\n        System.out.println(sb);\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '8 3\n1 3 -1 -3 5 3 6 7\n', expectedOutput: '3 3 5 5 6 7', isHidden: false },
      { label: 'Window 1', input: '4 1\n9 -2 5 0\n', expectedOutput: '9 -2 5 0', isHidden: true },
      { label: 'Full Window', input: '5 5\n-10 -3 -7 -1 -8\n', expectedOutput: '-1', isHidden: true },
    ],
  },
  {
    code: 'CA-344',
    slug: 'minimum-cluster-latency',
    title: 'Minimum Cluster Latency Threshold',
    summary: 'Binary-search the smallest integer throughput rate finishing all queues within H cycles.',
    description:
      'You have `n` packet queues. In one compute cycle a worker clears up to `R` packets from a single queue. Find the minimum integer `R` such that all queues are cleared in at most `H` total cycles.',
    difficulty: ProblemDifficulty.MEDIUM,
    inputFormat: 'Line 1: two integers n and H.\nLine 2: n positive integers representing queue sizes.',
    outputFormat: 'Single integer R.',
    constraints: ['1 <= n <= 10^5', 'n <= H <= 10^9', '1 <= q[i] <= 10^9'],
    examplesJson: [
      { input: '4 8\n3 6 7 11', output: '4' },
    ],
    tags: ['Binary Search', 'Greedy'],
    xpReward: 80,
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    editorial: 'The total cycles needed is monotonic non-increasing in R. Binary search R in [1, max(q)].',
    starterCodeJson: {
      PYTHON: `import sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n, h = data[0], data[1]\n    qs = data[2:2 + n]\n    lo, hi = 1, max(qs)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if sum((q + mid - 1) // mid for q in qs) <= h:\n            hi = mid\n        else:\n            lo = mid + 1\n    print(lo)\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n; long long h; if (!(cin >> n >> h)) return 0;\n    vector<long long> q(n);\n    long long hi = 1;\n    for (int i = 0; i < n; ++i) { cin >> q[i]; hi = max(hi, q[i]); }\n    long long lo = 1;\n    while (lo < hi) {\n        long long mid = lo + (hi - lo) / 2;\n        long long total = 0;\n        for (auto x : q) total += (x + mid - 1) / mid;\n        if (total <= h) hi = mid; else lo = mid + 1;\n    }\n    cout << lo << '\\n';\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        int n = Integer.parseInt(st.nextToken());\n        long h = Long.parseLong(st.nextToken());\n        long[] q = new long[n];\n        long hi = 1;\n        st = new StringTokenizer(br.readLine());\n        for (int i = 0; i < n; i++) { q[i] = Long.parseLong(st.nextToken()); hi = Math.max(hi, q[i]); }\n        long lo = 1;\n        while (lo < hi) {\n            long mid = lo + (hi - lo) / 2;\n            long total = 0;\n            for (long x : q) total += (x + mid - 1) / mid;\n            if (total <= h) hi = mid; else lo = mid + 1;\n        }\n        System.out.println(lo);\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '4 8\n3 6 7 11\n', expectedOutput: '4', isHidden: false },
      { label: 'Exact Match', input: '5 5\n30 11 23 4 20\n', expectedOutput: '30', isHidden: true },
      { label: 'Relaxed', input: '5 6\n30 11 23 4 20\n', expectedOutput: '23', isHidden: true },
    ],
  },
  {
    code: 'CA-392',
    slug: 'subarray-sum-divisible-by-k',
    title: 'Subarray Sum Divisible by K',
    summary: 'Count all contiguous subarrays whose sum is divisible by k.',
    description:
      'Given an array of `n` integers and an integer `k`, print the number of non-empty contiguous subarrays whose cumulative sum is divisible by `k`.',
    difficulty: ProblemDifficulty.MEDIUM,
    inputFormat: 'Line 1: two integers n and k.\nLine 2: n space-separated integers.',
    outputFormat: 'Single integer count.',
    constraints: ['1 <= n <= 10^5', '2 <= k <= 10^4', '-10^4 <= a[i] <= 10^4'],
    examplesJson: [
      { input: '6 5\n4 5 0 -2 -3 1', output: '7' },
    ],
    tags: ['Arrays', 'Hash Map', 'Dynamic Programming'],
    xpReward: 80,
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    editorial: 'Two prefix sums yield a divisible subarray iff they have the same normalized remainder modulo k: ((prefix % k) + k) % k.',
    starterCodeJson: {
      PYTHON: `import sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n, k = data[0], data[1]\n    freq = {0: 1}\n    prefix = total = 0\n    for x in data[2:2 + n]:\n        prefix = (prefix + x) % k\n        total += freq.get(prefix, 0)\n        freq[prefix] = freq.get(prefix, 0) + 1\n    print(total)\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, k; if (!(cin >> n >> k)) return 0;\n    unordered_map<int, long long> freq;\n    freq[0] = 1;\n    long long total = 0; int pref = 0;\n    for (int i = 0; i < n; ++i) {\n        int x; cin >> x;\n        pref = ((pref + x) % k + k) % k;\n        total += freq[pref]++;\n    }\n    cout << total << '\\n';\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        int n = Integer.parseInt(st.nextToken());\n        int k = Integer.parseInt(st.nextToken());\n        st = new StringTokenizer(br.readLine());\n        Map<Integer, Long> freq = new HashMap<>();\n        freq.put(0, 1L);\n        long total = 0; int pref = 0;\n        for (int i = 0; i < n; i++) {\n            int x = Integer.parseInt(st.nextToken());\n            pref = ((pref + x) % k + k) % k;\n            long seen = freq.getOrDefault(pref, 0L);\n            total += seen;\n            freq.put(pref, seen + 1);\n        }\n        System.out.println(total);\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '6 5\n4 5 0 -2 -3 1\n', expectedOutput: '7', isHidden: false },
      { label: 'Single Non-Div', input: '1 9\n5\n', expectedOutput: '0', isHidden: true },
      { label: 'All Zeros', input: '4 3\n0 0 0 0\n', expectedOutput: '10', isHidden: true },
    ],
  },
  {
    code: 'CA-418',
    slug: 'shortest-relay-path-energy',
    title: 'Shortest Relay Path with Energy Budget',
    summary: 'Minimum latency from node 0 to node n-1 without exceeding energy budget E.',
    description:
      'Given a directed graph of `n` cyber relays, `m` edges `(u, v, latency, energy)`, and an energy budget `E`, find the minimum total latency from node `0` to node `n - 1` using at most `E` total energy. Print `-1` if unreachable.',
    difficulty: ProblemDifficulty.HARD,
    inputFormat: 'Line 1: n m E.\nNext m lines: u v latency energy.',
    outputFormat: 'Single integer minimum latency or -1.',
    constraints: ['2 <= n <= 5000', '0 <= E <= 100', 'latency, energy >= 0'],
    examplesJson: [
      { input: '4 4 5\n0 1 2 2\n1 3 4 2\n0 2 1 4\n2 3 2 3', output: '6' },
    ],
    tags: ['Graphs', 'Dijkstra', 'Dynamic Programming'],
    xpReward: 130,
    timeLimitMs: 2500,
    memoryLimitMb: 256,
    editorial: 'Run state-expanded Dijkstra on (node, energyUsed). Keep bestDist[node][energy] and return the first distance reaching n - 1.',
    starterCodeJson: {
      PYTHON: `import heapq\nimport sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n, m, budget = data[0], data[1], data[2]\n    adj: list[list[tuple[int, int, int]]] = [[] for _ in range(n)]\n    idx = 3\n    for _ in range(m):\n        u, v, lat, eng = data[idx], data[idx + 1], data[idx + 2], data[idx + 3]\n        idx += 4\n        adj[u].append((v, lat, eng))\n    INF = 10**18\n    dist = [[INF] * (budget + 1) for _ in range(n)]\n    dist[0][0] = 0\n    pq = [(0, 0, 0)]\n    while pq:\n        d, u, e = heapq.heappop(pq)\n        if u == n - 1:\n            print(d)\n            return\n        if d > dist[u][e]:\n            continue\n        for v, lat, eng in adj[u]:\n            ne = e + eng\n            if ne <= budget and d + lat < dist[v][ne]:\n                dist[v][ne] = d + lat\n                heapq.heappush(pq, (d + lat, v, ne))\n    print(-1)\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <tuple>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, m, E; if (!(cin >> n >> m >> E)) return 0;\n    vector<vector<tuple<int,int,int>>> adj(n);\n    for (int i = 0; i < m; ++i) {\n        int u, v, w, e; cin >> u >> v >> w >> e;\n        adj[u].push_back({v, w, e});\n    }\n    const long long INF = 1e18;\n    vector<vector<long long>> dist(n, vector<long long>(E + 1, INF));\n    using State = tuple<long long, int, int>;\n    priority_queue<State, vector<State>, greater<State>> pq;\n    dist[0][0] = 0;\n    pq.push({0, 0, 0});\n    while (!pq.empty()) {\n        auto [d, u, e] = pq.top(); pq.pop();\n        if (u == n - 1) { cout << d << '\\n'; return 0; }\n        if (d > dist[u][e]) continue;\n        for (auto [v, w, eng] : adj[u]) {\n            int ne = e + eng;\n            if (ne <= E && d + w < dist[v][ne]) {\n                dist[v][ne] = d + w;\n                pq.push({d + w, v, ne});\n            }\n        }\n    }\n    cout << -1 << '\\n';\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        int n = Integer.parseInt(st.nextToken());\n        int m = Integer.parseInt(st.nextToken());\n        int E = Integer.parseInt(st.nextToken());\n        List<int[]>[] adj = new ArrayList[n];\n        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();\n        for (int i = 0; i < m; i++) {\n            st = new StringTokenizer(br.readLine());\n            int u = Integer.parseInt(st.nextToken());\n            int v = Integer.parseInt(st.nextToken());\n            int w = Integer.parseInt(st.nextToken());\n            int e = Integer.parseInt(st.nextToken());\n            adj[u].add(new int[]{v, w, e});\n        }\n        long INF = (long) 1e18;\n        long[][] dist = new long[n][E + 1];\n        for (long[] row : dist) Arrays.fill(row, INF);\n        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));\n        dist[0][0] = 0;\n        pq.offer(new long[]{0, 0, 0});\n        while (!pq.isEmpty()) {\n            long[] cur = pq.poll();\n            long d = cur[0]; int u = (int) cur[1], e = (int) cur[2];\n            if (u == n - 1) { System.out.println(d); return; }\n            if (d > dist[u][e]) continue;\n            for (int[] ed : adj[u]) {\n                int ne = e + ed[2];\n                if (ne <= E && d + ed[1] < dist[ed[0]][ne]) {\n                    dist[ed[0]][ne] = d + ed[1];\n                    pq.offer(new long[]{d + ed[1], ed[0], ne});\n                }\n            }\n        }\n        System.out.println(-1);\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '4 4 5\n0 1 2 2\n1 3 4 2\n0 2 1 4\n2 3 2 3\n', expectedOutput: '6', isHidden: false },
      { label: 'Unreachable Budget', input: '3 2 1\n0 1 2 2\n1 2 3 2\n', expectedOutput: '-1', isHidden: true },
      { label: 'Tight Optimum', input: '4 5 4\n0 1 1 2\n1 3 9 2\n0 2 3 1\n2 3 2 3\n0 3 20 1\n', expectedOutput: '5', isHidden: true },
    ],
  },
  {
    code: 'CA-470',
    slug: 'cyber-grid-partition-dp',
    title: 'Cyber Grid Partition DP',
    summary: 'Split n workloads into k contiguous shards minimizing the heaviest shard load.',
    description:
      'Partition an array of `n` non-negative integers into `k` contiguous non-empty subarrays so that the largest subarray sum is minimized. Print that minimized maximum sum.',
    difficulty: ProblemDifficulty.HARD,
    inputFormat: 'Line 1: two integers n and k.\nLine 2: n non-negative integers.',
    outputFormat: 'Single integer.',
    constraints: ['1 <= k <= n <= 10^5', '0 <= a[i] <= 10^6'],
    examplesJson: [
      { input: '5 2\n7 2 5 10 8', output: '18' },
    ],
    tags: ['Binary Search', 'Dynamic Programming', 'Greedy'],
    xpReward: 130,
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    editorial: 'Binary search the maximum allowed shard sum between max(a) and sum(a), greedily counting required shards.',
    starterCodeJson: {
      PYTHON: `import sys\n\ndef solve() -> None:\n    data = list(map(int, sys.stdin.read().split()))\n    n, k = data[0], data[1]\n    nums = data[2:2 + n]\n    lo, hi = max(nums), sum(nums)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        parts, cur = 1, 0\n        for x in nums:\n            if cur + x > mid:\n                parts += 1\n                cur = x\n            else:\n                cur += x\n        if parts <= k:\n            hi = mid\n        else:\n            lo = mid + 1\n    print(lo)\n\nif __name__ == "__main__":\n    solve()\n`,
      CPP: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, k; if (!(cin >> n >> k)) return 0;\n    vector<long long> a(n);\n    long long lo = 0, hi = 0;\n    for (int i = 0; i < n; ++i) { cin >> a[i]; lo = max(lo, a[i]); hi += a[i]; }\n    while (lo < hi) {\n        long long mid = lo + (hi - lo) / 2;\n        int parts = 1; long long cur = 0;\n        for (auto x : a) {\n            if (cur + x > mid) { ++parts; cur = x; }\n            else cur += x;\n        }\n        if (parts <= k) hi = mid; else lo = mid + 1;\n    }\n    cout << lo << '\\n';\n    return 0;\n}\n`,
      JAVA: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        StringTokenizer st = new StringTokenizer(br.readLine());\n        int n = Integer.parseInt(st.nextToken());\n        int k = Integer.parseInt(st.nextToken());\n        st = new StringTokenizer(br.readLine());\n        long[] a = new long[n];\n        long lo = 0, hi = 0;\n        for (int i = 0; i < n; i++) { a[i] = Long.parseLong(st.nextToken()); lo = Math.max(lo, a[i]); hi += a[i]; }\n        while (lo < hi) {\n            long mid = lo + (hi - lo) / 2;\n            int parts = 1; long cur = 0;\n            for (long x : a) {\n                if (cur + x > mid) { parts++; cur = x; }\n                else cur += x;\n            }\n            if (parts <= k) hi = mid; else lo = mid + 1;\n        }\n        System.out.println(lo);\n    }\n}\n`,
    },
    testCases: [
      { label: 'Sample 1', input: '5 2\n7 2 5 10 8\n', expectedOutput: '18', isHidden: false },
      { label: 'Three Shards', input: '3 3\n1 4 4\n', expectedOutput: '4', isHidden: true },
      { label: 'Single Shard', input: '4 1\n10 20 30 40\n', expectedOutput: '100', isHidden: true },
    ],
  },
];

const SEED_ACHIEVEMENTS = [
  { code: 'FIRST_BLOOD', title: 'First Blood', description: 'Solve your first algorithmic challenge in CodeArena.', rarity: AchievementRarity.COMMON, iconName: 'Zap', ruleType: 'SOLVED_COUNT', threshold: 1, xpBonus: 50 },
  { code: 'RISING_CODER', title: 'Rising Coder', description: 'Solve 5 unique problems.', rarity: AchievementRarity.COMMON, iconName: 'Target', ruleType: 'SOLVED_COUNT', threshold: 5, xpBonus: 100 },
  { code: 'OVERCLOCKED_STREAK', title: 'Overclocked Streak', description: 'Maintain a 7-day coding streak.', rarity: AchievementRarity.RARE, iconName: 'Flame', ruleType: 'STREAK_DAYS', threshold: 7, xpBonus: 150 },
  { code: 'CENTURY_SOLVER', title: 'Century Solver', description: 'Reach 100 accepted solutions.', rarity: AchievementRarity.EPIC, iconName: 'Star', ruleType: 'SOLVED_COUNT', threshold: 100, xpBonus: 500 },
  { code: 'XP_VANGUARD', title: 'XP Vanguard', description: 'Accumulate 1,000 total XP.', rarity: AchievementRarity.RARE, iconName: 'Cpu', ruleType: 'XP', threshold: 1000, xpBonus: 150 },
  { code: 'QUANTUM_CONTENDER', title: 'Quantum Contender', description: 'Reach a contest rating of 1,500+.', rarity: AchievementRarity.EPIC, iconName: 'Trophy', ruleType: 'RATING', threshold: 1500, xpBonus: 300 },
  { code: 'APEX_GRANDMASTER', title: 'Apex Grandmaster', description: 'Break into the 2,200+ rating bracket.', rarity: AchievementRarity.LEGENDARY, iconName: 'Crown', ruleType: 'RATING', threshold: 2200, xpBonus: 1000 },
  { code: 'SUBMISSION_GRINDER', title: 'Arena Veteran', description: 'Submit 25 solutions across problems.', rarity: AchievementRarity.RARE, iconName: 'Shield', ruleType: 'SUBMISSION_COUNT', threshold: 25, xpBonus: 120 },
];

async function main() {
  const isProd = process.env.NODE_ENV === 'production';
  const adminEmail = (process.env.ADMIN_SEED_EMAIL ?? 'admin@codearena.dev').trim().toLowerCase();
  const adminUsername = (process.env.ADMIN_SEED_USERNAME ?? 'arena_admin').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  const syncAdminPassword = process.env.ADMIN_SYNC_PASSWORD === 'true';

  if (isProd && (!adminPassword || adminPassword.length < 12 || adminPassword.includes('ChangeMe'))) {
    throw new Error(
      'In production, ADMIN_SEED_PASSWORD must be explicitly set to a strong password (>= 12 chars) without placeholders.',
    );
  }

  const effectivePassword = adminPassword ?? 'ChangeMeAdmin!2026';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  let adminUser = existingAdmin;
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash(effectivePassword, 12);
    adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        username: adminUsername,
        passwordHash: adminHash,
        role: 'ADMIN',
        isEmailVerified: true,
        profile: {
          create: {
            displayName: 'Arena Administrator',
            bio: 'Platform architect and problem curator.',
            countryCode: 'US',
            rating: 1600,
            maxRating: 1600,
            xp: 500,
          },
        },
      },
    });
    console.log(`Created admin account: ${adminEmail} (username: ${adminUsername})`);
  } else {
    const passwordMatches = await bcrypt.compare(effectivePassword, existingAdmin.passwordHash);
    if (!passwordMatches) {
      if (syncAdminPassword) {
        const newHash = await bcrypt.hash(effectivePassword, 12);
        const [, updated] = await prisma.$transaction([
          prisma.refreshToken.updateMany({
            where: { userId: existingAdmin.id, revokedAt: null },
            data: { revokedAt: new Date() },
          }),
          prisma.user.update({
            where: { id: existingAdmin.id },
            data: { passwordHash: newHash, role: 'ADMIN' },
          }),
        ]);
        adminUser = updated;
        console.log(
          `Rotated password and revoked active sessions for existing admin: ${adminEmail}`,
        );
      } else {
        console.warn(
          `WARNING: Existing admin (${adminEmail}) password does NOT match ADMIN_SEED_PASSWORD. Set ADMIN_SYNC_PASSWORD=true or run "npm run admin:rotate-password" to rotate safely.`,
        );
      }
    } else {
      console.log(`Admin account already synced: ${adminEmail}`);
    }
  }

  if (!adminUser) {
    throw new Error('Failed to resolve seeded administrator account.');
  }

  // Seed achievements
  for (const ach of SEED_ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { code: ach.code },
      update: ach,
      create: ach,
    });
  }
  console.log(`Seeded ${SEED_ACHIEVEMENTS.length} achievements.`);

  // Seed problems + test cases
  const seededProblems: { id: string; code: string }[] = [];
  for (const prob of SEED_PROBLEMS) {
    const existing = await prisma.problem.findUnique({ where: { code: prob.code } });
    if (existing) {
      seededProblems.push({ id: existing.id, code: existing.code });
      continue;
    }

    const created = await prisma.problem.create({
      data: {
        code: prob.code,
        slug: prob.slug,
        title: prob.title,
        summary: prob.summary,
        description: prob.description,
        difficulty: prob.difficulty,
        inputFormat: prob.inputFormat,
        outputFormat: prob.outputFormat,
        constraints: prob.constraints,
        examplesJson: prob.examplesJson,
        tags: prob.tags,
        supportedLanguages: [ProgrammingLanguage.PYTHON, ProgrammingLanguage.CPP, ProgrammingLanguage.JAVA],
        starterCodeJson: prob.starterCodeJson,
        editorial: prob.editorial,
        timeLimitMs: prob.timeLimitMs,
        memoryLimitMb: prob.memoryLimitMb,
        xpReward: prob.xpReward,
        isPublished: true,
        authorId: adminUser.id,
        testCases: {
          create: prob.testCases.map((tc, index) => ({
            label: tc.label,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isHidden: tc.isHidden,
            orderIndex: index,
          })),
        },
      },
    });
    seededProblems.push({ id: created.id, code: created.code });
  }
  console.log(`Seeded ${seededProblems.length} problems with public & hidden test cases.`);

  // Seed realistic contests relative to current time
  const now = Date.now();
  const hour = 3600_000;
  const contests = [
    {
      slug: 'codearena-weekly-43',
      title: 'CodeArena Weekly Round #43',
      division: 'Div 1 + Div 2',
      description: 'Live algorithmic sprint covering hash maps, sliding windows, and state-expanded Dijkstra.',
      startTime: new Date(now - 30 * 60_000),
      endTime: new Date(now + 90 * 60_000),
      durationMinutes: 120,
      prizeXp: 1500,
      problemCodes: ['CA-101', 'CA-204', 'CA-418'],
    },
    {
      slug: 'cyber-systems-biweekly-20',
      title: 'Cyber Systems Biweekly #20',
      division: 'Rated · All Tiers',
      description: 'Timed round focusing on stacks, binary search on answer, and prefix remainders.',
      startTime: new Date(now + 48 * hour),
      endTime: new Date(now + 50 * hour),
      durationMinutes: 120,
      prizeXp: 1200,
      problemCodes: ['CA-114', 'CA-344', 'CA-392'],
    },
    {
      slug: 'graph-dp-invitational-1',
      title: 'Graph & DP Invitational',
      division: 'Rating >= 1400',
      description: 'High-difficulty round featuring shortest paths under constraints and shard partitioning.',
      startTime: new Date(now + 120 * hour),
      endTime: new Date(now + 122.5 * hour),
      durationMinutes: 150,
      prizeXp: 2400,
      problemCodes: ['CA-392', 'CA-418', 'CA-470'],
    },
    {
      slug: 'codearena-weekly-42',
      title: 'CodeArena Weekly Round #42',
      division: 'Div 1 + Div 2',
      description: 'Completed rated round testing greedy voting, hash lookups, and monotonic deques.',
      startTime: new Date(now - 168 * hour),
      endTime: new Date(now - 166 * hour),
      durationMinutes: 120,
      prizeXp: 1500,
      problemCodes: ['CA-101', 'CA-138', 'CA-204'],
    },
  ];

  for (const c of contests) {
    const existing = await prisma.contest.findUnique({ where: { slug: c.slug } });
    if (existing) continue;

    const links = c.problemCodes
      .map((code, idx) => {
        const found = seededProblems.find((p) => p.code === code);
        return found ? { problemId: found.id, orderIndex: idx, points: (idx + 1) * 100 } : null;
      })
      .filter((x): x is { problemId: string; orderIndex: number; points: number } => x !== null);

    await prisma.contest.create({
      data: {
        slug: c.slug,
        title: c.title,
        division: c.division,
        description: c.description,
        startTime: c.startTime,
        endTime: c.endTime,
        durationMinutes: c.durationMinutes,
        prizeXp: c.prizeXp,
        isPublished: true,
        createdById: adminUser.id,
        problems: { create: links },
      },
    });
  }
  console.log(`Seeded ${contests.length} contests.`);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
