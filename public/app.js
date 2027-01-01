{
// Short topic lessons: the idea, how to spot it, the usual trap, a self-check and a pattern in Python and C++.
const LESSONS={
'greedy':{idea:'Make the best-looking choice at each step and never go back. It works only when a good local choice can’t ruin the rest.',spot:'You’re asked for a maximum or minimum, and sorting makes the next choice obvious.',trap:'Trusting a greedy rule without testing it. Try to break it with 3 or 4 small numbers first.',q:'To attend the most non-overlapping events, do you sort by start, length or end?',a:'By end. Finishing earliest leaves the most room for what’s left.',name:'Most non-overlapping intervals',
py:`def most_events(events):
    events.sort(key=lambda e: e[1])
    count, free = 0, float('-inf')
    for start, end in events:
        if start >= free:
            count += 1
            free = end
    return count`,
cpp:`int mostEvents(vector<pair<int,int>> ev) {
    sort(ev.begin(), ev.end(), [](auto a, auto b) { return a.second < b.second; });
    int count = 0; long long freeAt = LLONG_MIN;
    for (auto [s, e] : ev)
        if (s >= freeAt) { count++; freeAt = e; }
    return count;
}`},
'strings':{idea:'Most easy string problems come down to counting letters or grouping equal neighbours.',spot:'Order doesn’t matter: count letters. Order matters: look at runs of equal characters.',trap:'Building a long string with repeated + in a loop, or forgetting the last group.',q:'How many groups of equal letters are in "aabbba"?',a:'Three: aa, bbb, a. Count the places where a letter differs from the one before, then add 1.',name:'Split into runs of equal letters',
py:`def runs(s):
    out = []
    for ch in s:
        if out and out[-1][0] == ch:
            out[-1][1] += 1
        else:
            out.append([ch, 1])
    return out`,
cpp:`vector<pair<char,int>> runs(const string& s) {
    vector<pair<char,int>> out;
    for (char ch : s) {
        if (!out.empty() && out.back().first == ch) out.back().second++;
        else out.push_back({ch, 1});
    }
    return out;
}`},
'sortings':{idea:'Sorting puts similar values side by side, so you only need to compare neighbours.',spot:'The answer doesn’t depend on the original order, or it asks for closest, smallest or k-th.',trap:'Losing original positions. Sort pairs of (value, index) if the output needs them.',q:'How do you find the smallest difference between any two numbers quickly?',a:'Sort, then check only neighbours. The closest pair is always side by side.',name:'Smallest difference between any two',
py:`def closest(a):
    a = sorted(a)
    return min(a[i + 1] - a[i] for i in range(len(a) - 1))`,
cpp:`int closest(vector<int> a) {
    sort(a.begin(), a.end());
    int best = INT_MAX;
    for (size_t i = 0; i + 1 < a.size(); i++) best = min(best, a[i + 1] - a[i]);
    return best;
}`},
'brute force':{idea:'Try every possibility, if the limits are small enough. Work out the number of steps before you code.',spot:'Small limits, such as n up to 100 or a value up to 1000.',trap:'Forgetting to multiply by the number of test cases.',q:'n is 5000 and you check every pair. About how many steps is that?',a:'About 12.5 million. That’s fine in C++ and may be tight in plain Python.',name:'Check every pair',
py:`def pairs_with_sum(a, target):
    count = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == target:
                count += 1
    return count`,
cpp:`int pairsWithSum(const vector<int>& a, int target) {
    int count = 0;
    for (size_t i = 0; i < a.size(); i++)
        for (size_t j = i + 1; j < a.size(); j++)
            if (a[i] + a[j] == target) count++;
    return count;
}`},
'implementation':{idea:'There’s no hidden trick. Turn the statement into code carefully, one rule at a time.',spot:'The statement is a list of rules or steps to follow.',trap:'Coding before working through a sample by hand.',q:'Your code passes the samples but fails later. What should you test first?',a:'The smallest input, usually n = 1, and then a case where all the values are equal.',name:'Follow moves on a grid',
py:`def walk(moves):
    step = {'U': (0, 1), 'D': (0, -1), 'L': (-1, 0), 'R': (1, 0)}
    x = y = 0
    for m in moves:
        dx, dy = step[m]
        x += dx
        y += dy
    return x, y`,
cpp:`pair<int,int> walk(const string& moves) {
    int x = 0, y = 0;
    for (char m : moves) {
        if (m == 'U') y++;
        if (m == 'D') y--;
        if (m == 'L') x--;
        if (m == 'R') x++;
    }
    return {x, y};
}`},
'math':{idea:'Look for a formula or a pattern so you can skip the loop.',spot:'Numbers go up to 10^9 or 10^18, so a loop is too slow.',trap:'Using decimal division. Large numbers lose accuracy, so stay with whole numbers.',q:'How do you round a / b up using only whole numbers?',a:'(a + b - 1) // b in Python, or (a + b - 1) / b in C++, when both are positive.',name:'Round up, and sum from 1 to n',
py:`def ceil_div(a, b):
    return (a + b - 1) // b

def sum_to(n):
    return n * (n + 1) // 2`,
cpp:`long long ceilDiv(long long a, long long b) { return (a + b - 1) / b; }

long long sumTo(long long n) { return n * (n + 1) / 2; }`},
'constructive algorithms':{idea:'You only need one valid answer, so look for a simple pattern that always works.',spot:'The statement says “print any” or “if there are several answers”.',trap:'Searching for an answer instead of solving n = 1, 2, 3, 4 by hand and finding the pattern.',q:'Build an ordering of 1 to n where no number is in its own position. What’s a simple way?',a:'Shift everything by one: 2, 3, …, n, 1. It fails only for n = 1, where no answer exists.',name:'No number in its own position',
py:`def shifted(n):
    if n == 1:
        return [-1]
    return list(range(2, n + 1)) + [1]`,
cpp:`vector<int> shifted(int n) {
    if (n == 1) return {-1};
    vector<int> p;
    for (int i = 2; i <= n; i++) p.push_back(i);
    p.push_back(1);
    return p;
}`},
'number theory':{idea:'Divisors come in pairs, so checking up to the square root finds all of them.',spot:'Words like divisible, remainder, prime, gcd or lcm.',trap:'Looping up to n when the square root of n is enough.',q:'How many steps does it take to find all divisors of 10^12?',a:'About a million, because the square root of 10^12 is 10^6.',name:'All divisors of n',
py:`def divisors(n):
    out = []
    i = 1
    while i * i <= n:
        if n % i == 0:
            out.append(i)
            if i != n // i:
                out.append(n // i)
        i += 1
    return sorted(out)`,
cpp:`vector<long long> divisors(long long n) {
    vector<long long> out;
    for (long long i = 1; i * i <= n; i++)
        if (n % i == 0) {
            out.push_back(i);
            if (i != n / i) out.push_back(n / i);
        }
    sort(out.begin(), out.end());
    return out;
}`},
'binary search':{idea:'If a value works and every larger one works too, halve the range until you find the first that works.',spot:'“Find the minimum x such that…”, and checking one x is easy.',trap:'Infinite loops. Use one version of the loop every time.',q:'How many checks does it take to search up to 10^9?',a:'About 30, because each check halves the range.',name:'First value that works',
py:`def first_true(lo, hi, ok):
    # ok(hi) must be true
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
cpp:`template <class F>
long long firstTrue(long long lo, long long hi, F ok) {
    // ok(hi) must be true
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`},
'two pointers':{idea:'Keep a window and move both ends only forward, so the total work stays small.',spot:'You need the longest or shortest stretch of neighbours that meets a limit.',trap:'Using it with negative numbers. Growing the window must only push the sum one way.',q:'Two loops are nested, so why isn’t this n × n steps?',a:'The left end only moves forward, at most n times in total.',name:'Longest stretch with sum at most k',
py:`def longest(a, k):
    left = total = best = 0
    for right in range(len(a)):
        total += a[right]
        while total > k:
            total -= a[left]
            left += 1
        best = max(best, right - left + 1)
    return best`,
cpp:`int longest(const vector<int>& a, long long k) {
    int left = 0, best = 0; long long total = 0;
    for (int right = 0; right < (int)a.size(); right++) {
        total += a[right];
        while (total > k) total -= a[left++];
        best = max(best, right - left + 1);
    }
    return best;
}`},
'dp':{idea:'Solve small versions first, save their answers and build the big one from them.',spot:'Each choice changes what you can pick later, and greedy fails on a small example.',trap:'Writing code before you can say in one sentence what dp[i] means.',q:'You can’t take two neighbours. What are your two choices at item i?',a:'Skip it and keep the best up to i - 1, or take it and add the best up to i - 2.',name:'Best sum with no two neighbours',
py:`def best_sum(a):
    take_prev, skip_prev = 0, 0
    for x in a:
        take_prev, skip_prev = skip_prev + x, max(skip_prev, take_prev)
    return max(take_prev, skip_prev)`,
cpp:`long long bestSum(const vector<int>& a) {
    long long take = 0, skip = 0;
    for (int x : a) {
        long long newTake = skip + x;
        skip = max(skip, take);
        take = newTake;
    }
    return max(take, skip);
}`},
'data structures':{idea:'Pick a container that answers your repeated question quickly: a map to count, a set to check, a heap for the smallest.',spot:'You keep searching the same list inside a loop.',trap:'Using “x in list” inside a loop. In Python, use a set or dictionary.',q:'How do you count equal pairs without comparing every pair?',a:'Go left to right. Each new value forms a pair with every equal value already seen.',name:'Count equal pairs',
py:`def equal_pairs(a):
    seen = {}
    pairs = 0
    for x in a:
        pairs += seen.get(x, 0)
        seen[x] = seen.get(x, 0) + 1
    return pairs`,
cpp:`long long equalPairs(const vector<int>& a) {
    map<int, long long> seen;
    long long pairs = 0;
    for (int x : a) pairs += seen[x]++;
    return pairs;
}`},
'bitmasks':{idea:'The bits of a number can stand for a set: bit i is 1 when item i is chosen.',spot:'n is at most about 20, or the statement mentions AND, OR or XOR.',trap:'Missing brackets. In C++, write (mask & 1) == 0, not mask & 1 == 0.',q:'How many subsets do 20 items have?',a:'About a million, or 2^20. That’s small enough to try them all in C++.',name:'Can some subset reach the target?',
py:`def can_reach(a, target):
    n = len(a)
    for mask in range(1 << n):
        total = sum(a[i] for i in range(n) if mask >> i & 1)
        if total == target:
            return True
    return False`,
cpp:`bool canReach(const vector<int>& a, long long target) {
    int n = a.size();
    for (int mask = 0; mask < (1 << n); mask++) {
        long long total = 0;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) total += a[i];
        if (total == target) return true;
    }
    return false;
}`},
'dfs and similar':{idea:'Start at one point, visit everything you can reach and mark it so you never visit twice.',spot:'Things are connected by roads, friendships or neighbouring cells.',trap:'Deep recursion in Python crashes. Use your own stack, as below.',q:'How do you count separate groups in a graph?',a:'Start a new search from each unvisited point. The number of searches is the number of groups.',name:'Count connected groups',
py:`def groups(n, edges):
    near = [[] for _ in range(n)]
    for u, v in edges:
        near[u].append(v)
        near[v].append(u)
    seen = [False] * n
    count = 0
    for s in range(n):
        if seen[s]:
            continue
        count += 1
        seen[s] = True
        stack = [s]
        while stack:
            u = stack.pop()
            for v in near[u]:
                if not seen[v]:
                    seen[v] = True
                    stack.append(v)
    return count`,
cpp:`int groups(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> near(n);
    for (auto [u, v] : edges) { near[u].push_back(v); near[v].push_back(u); }
    vector<bool> seen(n);
    int count = 0;
    for (int s = 0; s < n; s++) {
        if (seen[s]) continue;
        count++;
        seen[s] = true;
        vector<int> st{s};
        while (!st.empty()) {
            int u = st.back(); st.pop_back();
            for (int v : near[u]) if (!seen[v]) { seen[v] = true; st.push_back(v); }
        }
    }
    return count;
}`},
'combinatorics':{idea:'Count the ways with multiplication and “n choose k” without listing them.',spot:'“In how many ways”, often with an answer modulo 10^9 + 7.',trap:'Dividing normally under a modulus. Multiply by the modular inverse.',q:'How many ways are there to pick 2 people from 5?',a:'10, because 5 × 4 / 2 = 10. The order of the two doesn’t matter.',name:'n choose k, modulo 10^9 + 7',
py:`MOD = 10**9 + 7

def choose(n, k):
    if k < 0 or k > n:
        return 0
    top = bottom = 1
    for i in range(k):
        top = top * (n - i) % MOD
        bottom = bottom * (i + 1) % MOD
    return top * pow(bottom, MOD - 2, MOD) % MOD`,
cpp:`const long long MOD = 1e9 + 7;

long long power(long long b, long long e) {
    long long r = 1;
    for (b %= MOD; e; e >>= 1, b = b * b % MOD) if (e & 1) r = r * b % MOD;
    return r;
}

long long choose(long long n, long long k) {
    if (k < 0 || k > n) return 0;
    long long top = 1, bottom = 1;
    for (long long i = 0; i < k; i++) {
        top = top * ((n - i) % MOD) % MOD;
        bottom = bottom * (i + 1) % MOD;
    }
    return top * power(bottom, MOD - 2) % MOD;
}`}};
const SAME={graphs:'dfs and similar',trees:'dfs and similar',dsu:'dfs and similar','ternary search':'binary search',hashing:'data structures'};
const BENCH={"800": {"n": 13, "solved": 110, "share": {"binary search": 0.025, "bitmasks": 0.032, "brute force": 0.2, "combinatorics": 0.01, "constructive algorithms": 0.133, "data structures": 0.033, "dfs and similar": 0.018, "dp": 0.045, "games": 0.027, "geometry": 0.011, "graphs": 0.017, "greedy": 0.348, "implementation": 0.434, "math": 0.415, "number theory": 0.074, "sortings": 0.126, "strings": 0.152, "two pointers": 0.029}}, "1000": {"n": 20, "solved": 146.5, "share": {"binary search": 0.059, "bitmasks": 0.046, "brute force": 0.196, "combinatorics": 0.021, "constructive algorithms": 0.199, "data structures": 0.057, "dfs and similar": 0.017, "dp": 0.077, "games": 0.042, "geometry": 0.012, "graphs": 0.014, "greedy": 0.458, "implementation": 0.3, "math": 0.425, "number theory": 0.109, "sortings": 0.148, "strings": 0.111, "two pointers": 0.054}}, "1200": {"n": 20, "solved": 197.0, "share": {"binary search": 0.072, "bitmasks": 0.051, "brute force": 0.193, "combinatorics": 0.029, "constructive algorithms": 0.203, "data structures": 0.078, "dfs and similar": 0.021, "dp": 0.094, "dsu": 0.011, "games": 0.044, "geometry": 0.023, "graphs": 0.018, "greedy": 0.437, "implementation": 0.298, "math": 0.435, "number theory": 0.105, "sortings": 0.15, "strings": 0.119, "trees": 0.011, "two pointers": 0.062}}, "1400": {"n": 20, "solved": 526.5, "share": {"binary search": 0.126, "bitmasks": 0.071, "brute force": 0.202, "combinatorics": 0.048, "constructive algorithms": 0.207, "data structures": 0.117, "dfs and similar": 0.064, "divide and conquer": 0.013, "dp": 0.177, "dsu": 0.025, "games": 0.042, "geometry": 0.018, "graphs": 0.056, "greedy": 0.472, "implementation": 0.26, "interactive": 0.015, "math": 0.404, "number theory": 0.099, "shortest paths": 0.016, "sortings": 0.145, "strings": 0.084, "trees": 0.043, "two pointers": 0.079}}, "1600": {"n": 20, "solved": 498.5, "share": {"binary search": 0.115, "bitmasks": 0.076, "brute force": 0.191, "combinatorics": 0.055, "constructive algorithms": 0.215, "data structures": 0.12, "dfs and similar": 0.069, "divide and conquer": 0.016, "dp": 0.169, "dsu": 0.027, "games": 0.048, "geometry": 0.021, "graphs": 0.063, "greedy": 0.459, "hashing": 0.011, "implementation": 0.254, "interactive": 0.016, "math": 0.422, "number theory": 0.109, "shortest paths": 0.016, "sortings": 0.148, "strings": 0.085, "trees": 0.044, "two pointers": 0.074}}, "1800": {"n": 20, "solved": 250.5, "share": {"binary search": 0.123, "bitmasks": 0.081, "brute force": 0.204, "combinatorics": 0.066, "constructive algorithms": 0.219, "data structures": 0.159, "dfs and similar": 0.078, "divide and conquer": 0.028, "dp": 0.203, "dsu": 0.031, "games": 0.045, "geometry": 0.019, "graphs": 0.079, "greedy": 0.444, "hashing": 0.013, "implementation": 0.266, "interactive": 0.022, "math": 0.391, "number theory": 0.097, "probabilities": 0.01, "shortest paths": 0.017, "sortings": 0.139, "strings": 0.094, "trees": 0.062, "two pointers": 0.076}}, "2000": {"n": 20, "solved": 767.5, "share": {"binary search": 0.14, "bitmasks": 0.08, "brute force": 0.205, "combinatorics": 0.073, "constructive algorithms": 0.241, "data structures": 0.178, "dfs and similar": 0.086, "divide and conquer": 0.032, "dp": 0.226, "dsu": 0.039, "games": 0.047, "geometry": 0.021, "graphs": 0.093, "greedy": 0.46, "hashing": 0.016, "implementation": 0.247, "interactive": 0.032, "math": 0.393, "number theory": 0.095, "probabilities": 0.015, "shortest paths": 0.022, "sortings": 0.142, "strings": 0.077, "ternary search": 0.011, "trees": 0.073, "two pointers": 0.08}}, "2200": {"n": 20, "solved": 679.0, "share": {"binary search": 0.139, "bitmasks": 0.09, "brute force": 0.193, "combinatorics": 0.092, "constructive algorithms": 0.225, "data structures": 0.217, "dfs and similar": 0.105, "divide and conquer": 0.047, "dp": 0.261, "dsu": 0.046, "flows": 0.014, "games": 0.042, "geometry": 0.022, "graphs": 0.11, "greedy": 0.415, "hashing": 0.021, "implementation": 0.227, "interactive": 0.036, "math": 0.368, "matrices": 0.01, "number theory": 0.091, "probabilities": 0.023, "shortest paths": 0.028, "sortings": 0.134, "strings": 0.07, "trees": 0.106, "two pointers": 0.077}}};
const $=i=>document.getElementById(i),DAY=864e5;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dayOf=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const key=p=>p.contestId+'-'+p.index;
const link=p=>`https://codeforces.com/problemset/problem/${encodeURIComponent(p.contestId)}/${encodeURIComponent(p.index)}`;

async function api(path){
  let blocked=0;
  for(let n=0;n<4;n++){
    let res,j;
    // fetch itself failing means no connection, or a preview or blocker stopping it.
    try{res=await fetch('https://codeforces.com/api/'+path)}catch{if(++blocked>1)throw Error('This page can’t reach Codeforces. If you’re seeing a file preview, download the file and open it in your browser. Otherwise check your internet or ad blocker.');await sleep(1500);continue}
    try{j=await res.json()}catch{await sleep(2200);continue}
    if(j.status==='OK')return j.result;
    if(!/limit/i.test(j.comment||''))throw Error(/not found/i.test(j.comment)?'No Codeforces user has that handle. Check the spelling.':'Codeforces said: '+j.comment);
    await sleep(2200);
  }
  throw Error('Codeforces isn’t responding right now. Try again in a minute.');
}
// The problem list is large, so keep a compact copy for a day.
async function problems(){
  const c=store.get('n3.problems');
  let rows=c&&Date.now()-c.at<DAY?c.rows:null;
  if(!rows){
    const r=await api('problemset.problems'),cnt={};
    r.problemStatistics.forEach(s=>cnt[key(s)]=s.solvedCount);
    rows=r.problems.filter(p=>p.rating&&!p.tags.includes('*special')).map(p=>[p.contestId,p.index,p.name,p.rating,p.tags.join('|'),cnt[key(p)]||0]);
    store.set('n3.problems',{at:Date.now(),rows});
  }
  return rows.map(([contestId,index,name,rating,t,solved])=>({contestId,index,name,rating,tags:t?t.split('|'):[],solved}));
}

function analyse(info,subs,all){
  const map=new Map(all.map(p=>[key(p),p])),solved=new Map(),tried=new Map(),days=new Set();
  for(const s of subs){ // newest first
    const p=s.problem;if(!p.contestId||p.contestId>=1e5)continue;
    const k=key(p);
    if(s.verdict==='OK'){solved.set(k,map.get(k)||p);days.add(dayOf(s.creationTimeSeconds*1000))}
    else if(s.verdict&&!['TESTING','COMPILATION_ERROR','SKIPPED'].includes(s.verdict))tried.set(k,(tried.get(k)||0)+1);
  }
  const rated=[...solved.values()].filter(p=>p.rating),recent=rated.slice(0,30).map(p=>p.rating).sort((a,b)=>a-b);
  const mid=recent.length?recent[recent.length>>1]:800;
  const level=Math.min(3000,Math.max(800,Math.round(Math.max(info.rating||0,mid)/100)*100));
  // Same problem can appear in both divisions under another id: match by name as well.
  const names=new Set([...solved.values()].map(p=>p.name));
  const unfinished=[...tried].filter(([k])=>!solved.has(k)&&map.has(k)&&!names.has(map.get(k).name)).map(([k,n])=>({...map.get(k),tries:n})).sort((a,b)=>a.rating-b.rating);
  const bands=Object.keys(BENCH).map(Number).sort((a,b)=>a-b);
  const base=info.rating||level,band=bands.find(b=>b>base)||bands[bands.length-1],share=BENCH[band].share;
  const total=Math.max(rated.length,20);
  const topics=Object.entries(share).filter(([,v])=>v>=.03).map(([tag,v])=>{
    const have=rated.filter(p=>p.tags.includes(tag)).length,want=v*total;
    return{tag,have,want,gap:want-have};
  }).filter(t=>t.gap>=1).sort((a,b)=>b.gap-a.gap);
  let streak=0,t=new Date();t.setHours(12,0,0,0);
  if(!days.has(dayOf(t)))t.setDate(t.getDate()-1);
  while(days.has(dayOf(t))){streak++;t.setDate(t.getDate()-1)}
  return{info,all,map,solved,names,rated,level,unfinished,topics,band,streak};
}

function choose(a,{tag,lo,hi},skip){
  const ok=(p,l,h)=>p.rating>=l&&p.rating<=h&&(!tag||p.tags.includes(tag))&&!a.solved.has(key(p))&&!a.names.has(p.name)&&!skip.has(key(p));
  let c=[];
  for(let w=0;w<=600&&c.length<5;w+=100)c=a.all.filter(p=>ok(p,lo,hi+w));
  // Widely solved problems that few other tags muddy make the best practice.
  const score=p=>Math.log(p.solved+1)-p.tags.length*.25+(p.contestId>=1000?1:0);
  c=c.sort((x,y)=>score(y)-score(x)).slice(0,12);
  return c[Math.floor(Math.random()*c.length)];
}
// round is 0 for the daily three and goes up with each extra set, so the topics change.
function slot(a,i,skip,round=0){
  const L=a.level,T=a.topics,d=Math.floor(Date.now()/DAY);
  if(i===0){
    const u=a.unfinished.filter(p=>p.rating<=L+300&&!skip.has(key(p)))[0];
    if(u)return{k:key(u),kind:'Finish it',why:`You tried this ${u.tries} ${u.tries===1?'time':'times'} without solving it.`};
    const p=choose(a,{lo:Math.max(800,L-200),hi:L},skip);
    return p&&{k:key(p),kind:'Warm up',why:'You have nothing unfinished near your level, so start with a comfortable one.'};
  }
  const t=T.length?T[(d+i-1+round*2)%Math.min(T.length,4)]:null;
  const r=i===1?{lo:Math.max(800,L-100),hi:L}:{lo:L+100,hi:L+200};
  const p=(t&&choose(a,{tag:t.tag,...r},skip))||choose(a,r,skip);
  if(!p)return null;
  const on=t&&p.tags.includes(t.tag);
  return{k:key(p),kind:i===2?'Stretch':on?'Weak topic':'At your level',why:(on?`Practises ${t.tag}. `:'')+(i===1?'Around your level.':'Harder than your usual. Give it 45 minutes before reading the editorial.')};
}
const planKey=a=>'n3.plan.'+a.info.handle.toLowerCase();
function getPlan(a){
  const old=store.get(planKey(a)),today=dayOf(Date.now());
  if(old&&old.day===today&&old.items.every(x=>a.map.has(x.k)))return old;
  const plan={day:today,items:[],seen:[]},skip=new Set();
  for(let i=0;i<3;i++){const s=slot(a,i,skip);if(s){s.i=i;plan.items.push(s);skip.add(s.k)}}
  store.set(planKey(a),plan);return plan;
}

let A=null,PLAN=null;
// The plan cards reuse the icons from the landing section; index 3 is the tick for a solved one.
const ICON=[...document.querySelectorAll('#land .ic')].map(e=>e.innerHTML).concat('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
const chip=p=>`<span class="r">rated ${esc(p.rating)}</span>`;
const times=n=>n+(n===1?' try':' tries');
const count=()=>PLAN.items.filter(x=>A.solved.has(x.k)).length;
function render(){
  const a=A,b=BENCH[a.band];
  $('me').innerHTML=[[a.info.rating??'None','Rating'],[a.solved.size,'Problems solved'],[a.level,'Practice level'],[a.streak,'Day streak']].map(([v,l])=>`<div class="glass"><b>${esc(v)}</b>${l}</div>`).join('');
  $('more').hidden=count()<PLAN.items.length;
  $('steps').innerHTML=PLAN.items.map((x,i)=>`<i class="${i<count()?'y':''}"></i>`).join('');
  $('plan').innerHTML=PLAN.items.map((x,n)=>{const p=a.map.get(x.k),did=a.solved.has(x.k);
    return`<li class="glass ${did?'did':''}"><span class="ic glass">${ICON[did?3:x.i]}</span><span class="kind">${did?'Solved':esc(x.kind)}, rated ${esc(p.rating)}</span><h3>${esc(p.name)}</h3><p class="soft">${esc(x.why)}</p><div class="acts">${did?'':`<a class="btn pri" href="${link(p)}" target="_blank" rel="noopener" aria-label="Solve ${esc(p.name)} on Codeforces">Solve ${esc(p.contestId+p.index)}</a><button data-n="${n}" aria-label="Swap ${esc(p.name)} for another problem">Swap</button>`}${subsOf(x.k).length?`<button data-c="${esc(x.k)}" aria-label="Coach notes for ${esc(p.name)}">Coach notes</button>`:''}</div></li>`}).join('');
  const total=Math.max(a.rated.length,20);
  $('how').textContent=a.topics.length?`The white line is what ${b.n} active coders rated ${a.band} to ${a.band+199} would typically have in ${total} solved problems.`:`Your topic mix already matches the ${b.n} active coders we compared, rated ${a.band} to ${a.band+199}. Keep raising the difficulty.`;
  const top=a.topics.slice(0,6),max=Math.max(1,...top.map(t=>t.want));
  $('topics').innerHTML=top.map(t=>`<div class="t"><div><b>${esc(t.tag)}</b><span>${t.have} of ${Math.round(t.want)}</span></div><span class="track" aria-hidden="true"><i style="width:${t.have/max*100}%"></i><u style="left:${t.want/max*100}%"></u></span></div>`).join('');
  $('left').hidden=$('nl').hidden=!a.unfinished.length;
  $('un').innerHTML=a.unfinished.slice(0,8).map(p=>`<a href="${link(p)}" target="_blank" rel="noopener"><span><span class="nm">${esc(p.name)}</span><br><span class="soft">${times(p.tries)}</span></span>${chip(p)}</a>`).join('');
}
function fail(t){$('err').textContent=t;$('err').hidden=!t;t?$('h').setAttribute('aria-invalid','true'):$('h').removeAttribute('aria-invalid')}
// One form serves both views: it moves into the top bar once a plan is showing.
function show(on){
  $('out').hidden=$('nav').hidden=!on;$('land').hidden=on;
  on?$('bar').append($('f')):$('err').before($('f'));
}
let busy=false;
async function load(handle,again,example){
  if(busy)return;busy=true;fail('');$('go').disabled=$('check').disabled=$('eg').disabled=true;$('out').setAttribute('aria-busy','true');
  const before=again?count():0;
  if(!again){ // hold the layout with placeholders while the API answers
    show(true);$('tp').hidden=$('left').hidden=$('me').hidden=$('coach').hidden=true;$('steps').innerHTML='<i></i><i></i><i></i>';$('plan').innerHTML='<li class="glass sk"></li>'.repeat(3);
  }
  try{
    $('msg').textContent='Reading submissions…';
    const q=encodeURIComponent(handle),[info]=await api('user.info?handles='+q);
    const subs=await api('user.status?handle='+q);
    $('msg').textContent='Choosing problems…';
    const all=await problems(),old=again?new Set(RAW.subs.map(s=>s.id)):null;RAW={info,subs,all};DEMO=!!example;A=analyse(info,subs,all);PLAN=getPlan(A);
    if(!example)store.set('n3.handle',info.handle);
    $('tp').hidden=$('me').hidden=false;render();
    const s=newest();if(!again||(s&&!old.has(s.id)))s?openCoach(key(s.problem)):openCoach('');if(again&&s&&!old.has(s.id))$('coach').scrollIntoView({block:'start'});
    const now=count(),n=PLAN.items.length;
    $('msg').textContent=example?`Example plan for ${info.handle}. Enter your own handle to get yours.`:!A.solved.size?'No solved problems yet, so this is a starter plan.':now===n?`All ${n} solved. Come back tomorrow, or keep going now.`:again&&now===before?(s&&!old.has(s.id)?'Not accepted yet. The coach has notes on your latest try.':'No new submissions for this plan yet.'):`${now} of ${n} solved. Only an accepted submission counts.`;
  }catch(e){if(again)$('msg').textContent=e.message;else{show(false);fail(e.message);$('h').focus()}}
  busy=false;$('go').disabled=$('check').disabled=$('eg').disabled=false;$('out').removeAttribute('aria-busy');
}
// ---- Coach: explains a submission, then teaches the topic behind the problem ----
let RAW=null,CUR=null,DEMO=false,LANG=store.get('n3.lang');
const settled=s=>s.verdict&&s.verdict!=='TESTING';
const subsOf=k=>RAW.subs.filter(s=>settled(s)&&key(s.problem)===k);
const newest=()=>PLAN.items.map(x=>subsOf(x.k)[0]).filter(Boolean).sort((a,b)=>b.id-a.id)[0];
const topicsOf=p=>{
  const plain=['implementation','math','brute force'],weak=A.topics.map(t=>t.tag);
  const rank=t=>(plain.includes(t)?100:0)+(weak.includes(t)?weak.indexOf(t):50);
  return[...new Set([...p.tags].sort((a,b)=>rank(a)-rank(b)).map(t=>LESSONS[t]?t:SAME[t]).filter(Boolean))];
};
function openCoach(k){
  const list=subsOf(k);if(!list.length){CUR=null;return renderCoach()}
  const p=A.map.get(k),tags=topicsOf(p),s=list[0],py=/py/i.test(s.programmingLanguage);
  CUR={k,tags,tag:tags[0],lang:LANG||(py?'py':'cpp'),next:null};
  if(s.verdict==='OK')CUR.next=choose(A,{tag:p.tags.find(t=>t===tags[0]||SAME[t]===tags[0]),lo:p.rating,hi:p.rating+100},new Set(PLAN.items.map(x=>x.k)));
  renderCoach();
}
function feedback(s,list){
  const py=/py/i.test(s.programmingLanguage),slowPy=py&&!/pypy/i.test(s.programmingLanguage),t=(s.passedTestCount||0)+1,fails=list.filter(x=>x.verdict!=='OK'&&x.verdict!=='COMPILATION_ERROR').length;
  switch(s.verdict){
    case'OK':return{h:'Accepted',p:fails?`You got there after ${fails} failed ${fails===1?'try':'tries'}. Before moving on, name the one thing that was wrong.`:'Solved on the first try.',l:['Say the key idea in one sentence, without looking at your code.','Work out roughly how many steps your code takes for the largest input.','Read one short accepted solution and note anything simpler than yours.']};
    case'WRONG_ANSWER':return{h:`Wrong answer on test ${t}`,p:t<=2?'It failed very early, so the cause is usually a misread statement or the output format.':'The early tests pass, so your idea may be mostly right but miss a special case.',l:[t<=2?'Run every sample and compare the output character by character.':'Try the smallest input, then all values equal, then already sorted and reversed.',py?'Check that each test case starts fresh. Lists or counters may carry over.':'Check for overflow. Use long long when values or sums can pass 2 × 10^9.','Write a slow but surely correct version and compare both on small random inputs.']};
    case'TIME_LIMIT_EXCEEDED':return{h:`Too slow on test ${t}`,p:'Your code takes too many steps for the larger inputs.',l:['Multiply your loops by the largest n. Much beyond 10^8 simple steps is usually too slow, and plain Python manages far fewer.',slowPy?'Submit the same code with PyPy 3. It often runs loops much faster than Python 3.':py?'Read input with sys.stdin and join the output before printing once.':'Add fast input: ios::sync_with_stdio(false); cin.tie(nullptr);','Look for a repeated search inside a loop that a set, map or sorting could replace.']};
    case'RUNTIME_ERROR':return{h:`Crashed on test ${t}`,p:t===1?'It crashed on the first test, so start with how you read the input.':'The program stopped with an error before finishing.',l:['Check every index, especially i + 1 and i - 1 at the ends.',py?'Check for deep recursion, empty lists and division by zero.':'Check array sizes, empty containers and division by zero.','Test with n = 1.']};
    case'MEMORY_LIMIT_EXCEEDED':return{h:`Too much memory on test ${t}`,p:'You’re storing more than the problem allows.',l:['Check the size of your largest list or table against the limits.','Keep only the previous row or value if that’s all you use.']};
    case'COMPILATION_ERROR':return{h:'It didn’t compile',p:'This doesn’t count as a failed attempt.',l:['Check that you chose the right language on Codeforces.','Fix the first error in the list. Later ones often come from it.']};
    default:return{h:'Not accepted yet',p:'Open the submission on Codeforces to see what happened.',l:['Run the samples again.','Test the smallest and largest inputs.']};
  }
}
function tutorPrompt(p,s){
  return`I'm practising on Codeforces. Problem: ${p.name} (${p.contestId}${p.index}, rated ${p.rating}) ${link(p)}
My last submission: ${feedback(s,[]).h}, in ${s.programmingLanguage}. My rating is ${A.info.rating||'none yet'}.
Act as my tutor. ${s.verdict==='OK'?'Ask me to explain my idea, then show me how my code could be simpler or faster.':'Do not give me the solution or corrected code. Ask one question at a time to help me find my own mistake, and give a small hint only if I am stuck.'}
If you cannot open the link, ask me to paste the statement.
My code:
`;
}
function renderCoach(){
  const box=$('coach');box.hidden=!CUR;if(!CUR)return;
  const p=A.map.get(CUR.k),list=subsOf(CUR.k),s=list[0],f=feedback(s,list),L=LESSONS[CUR.tag],won=s.verdict==='OK';
  const lesson=L?`<h3>${esc(CUR.tag[0].toUpperCase()+CUR.tag.slice(1))}</h3>
    ${CUR.tags.length>1?`<div class="chips" role="group" aria-label="Topics in this problem">${CUR.tags.slice(0,4).map(t=>`<button data-tag="${esc(t)}" aria-pressed="${t===CUR.tag}">${esc(t)}</button>`).join('')}</div>`:''}
    <p>${esc(L.idea)}</p><p><b>How to spot it:</b> ${esc(L.spot)}</p><p><b>Common trap:</b> ${esc(L.trap)}</p>
    <details><summary>Quick check: ${esc(L.q)}</summary><p>${esc(L.a)}</p></details>
    <details><summary>Code pattern: ${esc(L.name)}</summary><div class="chips" role="group" aria-label="Language"><button data-lang="py" aria-pressed="${CUR.lang==='py'}">Python</button><button data-lang="cpp" aria-pressed="${CUR.lang==='cpp'}">C++</button></div><pre tabindex="0"><code>${esc(L[CUR.lang])}</code></pre></details>`
    :'<h3>No lesson for this topic yet</h3><p>Use the tutor prompt to go deeper on this problem.</p>';
  box.innerHTML=`<h2>Coach</h2><p class="soft">${esc(p.name)}, your latest submission in ${esc(s.programmingLanguage)}</p>
  <div class="cols"><div><h3>${esc(f.h)}</h3><p>${esc(f.p)}</p><ol class="tips">${f.l.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
  <div class="acts">${CUR.next?`<a class="btn pri" href="${link(CUR.next)}" target="_blank" rel="noopener">Practise again: ${esc(CUR.next.name)}</a>`:''}<button id="copy">Copy AI tutor prompt</button></div>
  <p class="soft" id="copied" role="status">Paste it into Claude or another AI chat, then add your code.</p><textarea id="ptxt" readonly hidden aria-label="Tutor prompt"></textarea></div>
  <div>${won||!L?lesson:`<details class="big"><summary>Show the topic behind this problem</summary>${lesson}</details>`}</div></div>`;
}
$('coach').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='copy'){
    const t=tutorPrompt(A.map.get(CUR.k),subsOf(CUR.k)[0]);
    try{await navigator.clipboard.writeText(t);$('copied').textContent='Copied. Paste it into Claude or another AI chat, then add your code.'}
    catch{$('ptxt').hidden=false;$('ptxt').value=t;$('ptxt').select();$('copied').textContent='Copy the text below, then add your code.'}
    return;
  }
  const open=[...$('coach').querySelectorAll('details')].map(d=>d.open);
  const at=b.dataset.tag?'tag':'lang',v=b.dataset[at];CUR[at]=v;if(at==='lang'){LANG=v;store.set('n3.lang',v)}
  renderCoach();$('coach').querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);
  $('coach').querySelector(`[data-${at}="${v}"]`)?.focus();
});
// While the page is visible, look for new submissions so the coach reacts by itself.
let polling=false;
async function poll(){
  if(busy||polling||DEMO||!A||document.hidden)return;polling=true;
  const who=A.info.handle;
  try{
    const r=await fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(who)}&from=1&count=20`),j=await r.json();
    if(j.status==='OK'&&!busy&&A.info.handle===who){
      const seen=new Set(RAW.subs.map(s=>s.id)),fresh=j.result.filter(s=>settled(s)&&!seen.has(s.id));
      if(fresh.length){
        RAW.subs=[...fresh,...RAW.subs].sort((a,b)=>b.id-a.id);A=analyse(RAW.info,RAW.subs,RAW.all);render();
        if(ME&&fresh.some(s=>s.verdict==='OK'))score();
        const s=fresh.find(s=>PLAN.items.some(x=>x.k===key(s.problem)));
        if(s){openCoach(key(s.problem));$('msg').textContent=`${count()} of ${PLAN.items.length} solved. ${count()===PLAN.items.length?'That’s today’s plan done. ':''}New result for ${A.map.get(key(s.problem)).name}: the coach has notes below.`}
      }
    }
  }catch{}
  polling=false;
}
setInterval(poll,30000);document.addEventListener('visibilitychange',poll);
$('f').addEventListener('submit',e=>{e.preventDefault();const h=$('h').value.trim();if(h)load(h);else{fail('Enter your Codeforces handle.');$('h').focus()}});
$('h').addEventListener('input',()=>fail(''));
$('eg').addEventListener('click',()=>load('tourist',false,true));
$('check').addEventListener('click',()=>load(A.info.handle,true));
$('more').addEventListener('click',()=>{
  if(busy||!A)return;
  const from=PLAN.items.length,skip=new Set([...PLAN.seen,...PLAN.items.map(x=>x.k)]);
  for(let i=0;i<3;i++){const s=slot(A,i,skip,Math.ceil(from/3));if(s){s.i=i;PLAN.items.push(s);skip.add(s.k)}}
  const added=PLAN.items.length-from;
  if(!added){$('msg').textContent='No more problems fit your level right now.';return}
  store.set(planKey(A),PLAN);render();
  $('msg').textContent=`${count()} of ${PLAN.items.length} solved. ${added} more added.`;
  const next=$('plan').children[from];next.scrollIntoView({block:'center'});next.querySelector('a')?.focus({preventScroll:true});
});
$('plan').addEventListener('click',e=>{
  const c=e.target.closest('button[data-c]');if(c){openCoach(c.dataset.c);$('coach').scrollIntoView({block:'start'});return}
  const b=e.target.closest('button[data-n]');if(!b||busy)return;
  const n=+b.dataset.n,x=PLAN.items[n];PLAN.seen.push(x.k);
  const s=slot(A,x.i,new Set([...PLAN.seen,...PLAN.items.map(y=>y.k)]),Math.floor(n/3));
  if(!s){$('msg').textContent='No other problem fits this spot.';return}
  s.i=x.i;PLAN.items[n]=s;store.set(planKey(A),PLAN);render();
  if(CUR&&!PLAN.items.some(x=>x.k===CUR.k)){const l=newest();openCoach(l?key(l.problem):'')}
  document.querySelector(`button[data-n="${n}"]`)?.focus();
});
// ---- Login and leaderboard. These need the server, so they stay hidden when the page is opened as a file. ----
let ME=null,LIVE=false;
const call=async(path,method='GET')=>{const r=await fetch(path,{method});if(!r.ok)throw Error(r.status);return r.json()};
async function board(){
  try{
    const b=await call('/api/leaderboard');if(!b.ready)return;
    $('resets').textContent=`Resets ${new Date(b.resets).toLocaleString([],{weekday:'long',hour:'numeric',minute:'2-digit'})}.`;
    $('rows').innerHTML=b.rows.map(r=>`<tr class="${r.me?'mine':''}"><td>${r.place}</td><th scope="row"><a href="https://codeforces.com/profile/${encodeURIComponent(r.handle)}" target="_blank" rel="noopener">${esc(r.handle)}</a>${r.me?' <span class="soft">you</span>':''}<br><span class="soft">${r.rating?'rated '+esc(r.rating):'unrated'}</span></th><td>${esc(r.solved)}</td><td>${esc(r.points)}</td></tr>`).join('');
    $('tbl').hidden=!b.rows.length;$('none').hidden=!!b.rows.length;
  }catch{$('bmsg').textContent='The leaderboard didn’t load. Refresh to try again.'}
}
async function score(){if(!LIVE)return;try{if((await call('/api/sync','POST')).updated)await board()}catch{}}
async function account(){
  if(!location.protocol.startsWith('http'))return;
  let m;try{m=await call('/api/me')}catch{return}
  if(!m.ready)return;
  LIVE=true;ME=m.user;document.body.classList.toggle('user',!!ME);
  $('board').hidden=$('nb').hidden=false;$('signin').hidden=$('join').hidden=!!ME;$('acct').hidden=$('leave').hidden=!ME;
  if(ME)$('who').textContent=ME.handle;
  const why=new URLSearchParams(location.search).get('login');
  if(why){
    $('bmsg').textContent=why==='cancelled'?'Login was cancelled.':'Login didn’t work. Please try again.';
    history.replaceState(null,'',location.pathname);$('board').scrollIntoView();
  }
  board().then(score);
}
async function signOut(method,fail){
  try{await call('/api/me',method);store.set('n3.handle',null);location.assign('/')}catch{$('bmsg').textContent=fail}
}
$('logout').addEventListener('click',()=>signOut('POST','Log out didn’t work. Try again.'));
$('leave').addEventListener('click',()=>{if(confirm('Leave the leaderboard and delete your scores? This can’t be undone.'))signOut('DELETE','Your data wasn’t deleted. Try again.')});
account().finally(()=>{
  const h=ME?ME.handle:store.get('n3.handle');if(h&&!busy&&!A){$('h').value=h;load(h)}
});
}
