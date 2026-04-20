/* ============================================================
   data.js — Language definitions and proof logic
   Each language has: name, description, generateString(),
   split() for regular and CFL pumping, and checkMembership()
   ============================================================ */

const LANGUAGES = {

  /* ----------------------------------------------------------
     L = { aⁿbⁿ | n ≥ 1 }
     Classic proof that equal-count languages aren't regular
  ---------------------------------------------------------- */
  anbn: {
    name: "L = { aⁿbⁿ | n ≥ 1 }",
    description: "Equal number of a's followed by equal number of b's",
    alphabet: ['a', 'b'],

    generateString(p) {
      const n = p;
      return 'a'.repeat(n) + 'b'.repeat(n);
    },

    checkMembership(str) {
      const match = str.match(/^(a*)(b*)$/);
      if (!match) return false;
      const aCount = (str.match(/a/g) || []).length;
      const bCount = (str.match(/b/g) || []).length;
      return aCount === bCount && aCount > 0 && str === 'a'.repeat(aCount) + 'b'.repeat(bCount);
    },

    // Split for REGULAR pumping lemma: s = xyz
    // |xy| ≤ p, |y| ≥ 1 → both x and y fall in the 'a' block
    splitRegular(s, p) {
      const yLen = 1;
      const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return {
        parts: { x, y, z },
        labels: ['x', 'y', 'z'],
        colors: ['x', 'y', 'z']
      };
    },

    // Split for CFL pumping lemma: s = uvxyz
    splitCFL(s, p) {
      const n = p;
      const vLen = 1; const yLen = 1;
      const xLen = Math.max(0, Math.floor(n / 2) - 1);
      const uLen = n - xLen - vLen - yLen;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return {
        parts: { u, v, x, y, z },
        labels: ['u', 'v', 'x', 'y', 'z'],
        colors: ['u', 'v', 'x', 'y', 'z']
      };
    },

    pumpRegular(parts, i) {
      const { x, y, z } = parts;
      return x + y.repeat(i) + z;
    },

    pumpCFL(parts, i) {
      const { u, v, x, y, z } = parts;
      return u + v.repeat(i) + x + y.repeat(i) + z;
    },

    proofNote: "Because y is inside the a-block (forced by |xy| ≤ p), pumping changes only the count of a's. The b-count stays fixed, so pumped strings leave the language — contradiction!",
    theoremResult: "not regular",
    theoremBadge: "not-regular"
  },


  /* ----------------------------------------------------------
     L = { aⁿbⁿcⁿ | n ≥ 1 }
     Classic proof that triple-equal-count languages aren't CFL
  ---------------------------------------------------------- */
  anbncn: {
    name: "L = { aⁿbⁿcⁿ | n ≥ 1 }",
    description: "Equal counts of a's, b's, and c's in order",
    alphabet: ['a', 'b', 'c'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(p) + 'c'.repeat(p);
    },

    checkMembership(str) {
      const match = str.match(/^(a*)(b*)(c*)$/);
      if (!match) return false;
      const aC = (str.match(/a/g) || []).length;
      const bC = (str.match(/b/g) || []).length;
      const cC = (str.match(/c/g) || []).length;
      return aC === bC && bC === cC && aC > 0;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    // For CFL: vxy spans at most p chars, can't cover all three symbol types equally
    splitCFL(s, p) {
      const n = p;
      // Place vxy spanning b-block → v in b-block, y in c-block
      const uLen = n;
      const vLen = 1;
      const xLen = Math.max(0, n - 2);
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return {
        parts: { u, v, x, y, z },
        labels: ['u','v','x','y','z'],
        colors: ['u','v','x','y','z']
      };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Since vxy spans at most p characters, it can touch at most two symbol types. Pumping v and y together can never increase all three counts equally — contradiction!",
    theoremResult: "not context-free",
    theoremBadge: "not-cfl"
  },


  /* ----------------------------------------------------------
     L = { aᵖ | p is prime }
  ---------------------------------------------------------- */
  prime: {
    name: "L = { aᵖ | p is prime }",
    description: "Strings whose length is a prime number",
    alphabet: ['a'],

    generateString(p) {
      let n = 2 * p;
      while (!isPrime(n)) n++;
      return 'a'.repeat(n);
    },

    checkMembership(str) {
      if (!/^a+$/.test(str)) return false;
      return isPrime(str.length);
    },

    splitRegular(s, p) {
      const yLen = 2; const xLen = 0;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const vLen = 1; const yLen = 1;
      const uLen = 0;
      const xLen = Math.max(0, Math.floor(s.length / 2) - 1);
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return {
        parts: { u, v, x, y, z },
        labels: ['u','v','x','y','z'],
        colors: ['u','v','x','y','z']
      };
    },

    pumpRegular(parts, i) {
      return parts.x + parts.y.repeat(i) + parts.z;
    },
    pumpCFL(parts, i) {
      return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z;
    },

    proofNote: "If s = aⁿ where n is prime and n > p, then s = xyz with y = aᵏ (k ≥ 1). Pumping gives a^(n + ik). We can choose i = n+1, giving length n(k+1) which is composite — contradiction!",
    theoremResult: "not regular",
    theoremBadge: "not-regular"
  },


  /* ----------------------------------------------------------
     L = { aⁿb²ⁿ | n ≥ 1 }
  ---------------------------------------------------------- */
  anbn2: {
    name: "L = { aⁿb²ⁿ | n ≥ 1 }",
    description: "n a's followed by exactly 2n b's",
    alphabet: ['a', 'b'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(2 * p);
    },

    checkMembership(str) {
      const match = str.match(/^(a+)(b+)$/);
      if (!match) return false;
      const a = match[1].length, b = match[2].length;
      return b === 2 * a;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      const uLen = Math.max(0, n - 1);
      const vLen = 1;
      const xLen = 0;
      const yLen = 2;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return {
        parts: { u, v, x, y, z },
        labels: ['u','v','x','y','z'],
        colors: ['u','v','x','y','z']
      };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Pumping y (in the a-block) adds a's without adjusting b's, breaking the 2:1 ratio — contradiction!",
    theoremResult: "not regular",
    theoremBadge: "not-regular"
  },


  /* ----------------------------------------------------------
     L = { wwᴿ | w ∈ {a,b}* }  (palindromes of even length)
  ---------------------------------------------------------- */
  wwR: {
    name: "L = { wwᴿ | w ∈ {a,b}* }",
    description: "Even-length palindromes (e.g. abba, aabbaa)",
    alphabet: ['a', 'b'],

    generateString(p) {
      let w = '';
      for (let i = 0; i < p; i++) w += (i % 2 === 0 ? 'a' : 'b');
      return w + w.split('').reverse().join('');
    },

    checkMembership(str) {
      if (str.length % 2 !== 0) return false;
      const half = str.length / 2;
      const w  = str.slice(0, half);
      const wR = str.slice(half).split('').reverse().join('');
      return w === wR;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const vLen = 1; const yLen = 1;
      const uLen = Math.floor(p / 2);
      const xLen = Math.max(0, p - uLen - vLen - yLen);
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return {
        parts: { u, v, x, y, z },
        labels: ['u','v','x','y','z'],
        colors: ['u','v','x','y','z']
      };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Pumping y disturbs the symmetry of the palindrome — the pumped string can no longer be written as wwᴿ — contradiction!",
    theoremResult: "not regular",
    theoremBadge: "not-regular"
  },


  /* ----------------------------------------------------------
     Custom / user-defined — REMOVED
  ---------------------------------------------------------- */

  /* ----------------------------------------------------------
     L = { aⁿbⁿcⁿdⁿ | n ≥ 1 }  — not CFL
  ---------------------------------------------------------- */
  anbncndn: {
    name: "L = { aⁿbⁿcⁿdⁿ | n ≥ 1 }",
    description: "Equal counts of a's, b's, c's, and d's in order",
    alphabet: ['a', 'b', 'c', 'd'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(p) + 'c'.repeat(p) + 'd'.repeat(p);
    },

    checkMembership(str) {
      const match = str.match(/^(a*)(b*)(c*)(d*)$/);
      if (!match) return false;
      const aC = (str.match(/a/g) || []).length;
      const bC = (str.match(/b/g) || []).length;
      const cC = (str.match(/c/g) || []).length;
      const dC = (str.match(/d/g) || []).length;
      return aC === bC && bC === cC && cC === dC && aC > 0;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      const uLen = n;
      const vLen = 1;
      const xLen = Math.max(0, n - 2);
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Since vxy spans at most p characters, it can cover at most two symbol types. Pumping v and y together cannot increase all four counts equally — contradiction!",
    theoremResult: "not context-free",
    theoremBadge: "not-cfl"
  },


  /* ----------------------------------------------------------
     L = { aⁿbᵐcⁿdᵐ | n,m ≥ 1 }  — not CFL
  ---------------------------------------------------------- */
  anbmcndm: {
    name: "L = { aⁿbᵐcⁿdᵐ | n,m ≥ 1 }",
    description: "Interleaved equal-count pairs: n a's, m b's, n c's, m d's",
    alphabet: ['a', 'b', 'c', 'd'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(p) + 'c'.repeat(p) + 'd'.repeat(p);
    },

    checkMembership(str) {
      const match = str.match(/^(a+)(b+)(c+)(d+)$/);
      if (!match) return false;
      const n = match[1].length, m = match[2].length;
      const cn = match[3].length, dm = match[4].length;
      return n === cn && m === dm;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      // Place vxy spanning the b-block into c-block boundary
      const uLen = n;
      const vLen = 1;
      const xLen = Math.max(0, n - 2);
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "The vxy window (≤ p chars) cannot simultaneously span both the a/c boundary and the b/d boundary. Pumping disturbs one matched pair without fixing the other — contradiction!",
    theoremResult: "not context-free",
    theoremBadge: "not-cfl"
  },


  /* ----------------------------------------------------------
     L = { ww | w ∈ {a,b}* }  — not CFL
  ---------------------------------------------------------- */
  ww: {
    name: "L = { ww | w ∈ {a,b}* }",
    description: "Any string over {a,b} repeated twice (e.g. abab, aabb aabb)",
    alphabet: ['a', 'b'],

    generateString(p) {
      let w = '';
      for (let i = 0; i < p; i++) w += (i % 2 === 0 ? 'a' : 'b');
      return w + w;
    },

    checkMembership(str) {
      if (str.length % 2 !== 0) return false;
      const half = str.length / 2;
      return str.slice(0, half) === str.slice(half);
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      // Place vxy entirely within the first half
      const half = Math.floor(s.length / 2);
      const uLen = Math.max(0, half - 2);
      const vLen = 1;
      const xLen = 0;
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "The vxy window lies entirely in the first copy of w. Pumping changes the first copy's length without adjusting the second, so the two halves no longer match — contradiction!",
    theoremResult: "not context-free",
    theoremBadge: "not-cfl"
  },


  /* ----------------------------------------------------------
     L = { aⁿbⁿcᵐdᵐ | n ≠ m }  — not CFL
  ---------------------------------------------------------- */
  anbncmdm: {
    name: "L = { aⁿbⁿcᵐdᵐ | n ≠ m }",
    description: "aⁿbⁿ followed by cᵐdᵐ where the counts differ (n ≠ m)",
    alphabet: ['a', 'b', 'c', 'd'],

    generateString(p) {
      const n = p, m = p + 1;
      return 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(m) + 'd'.repeat(m);
    },

    checkMembership(str) {
      const match = str.match(/^(a+)(b+)(c+)(d+)$/);
      if (!match) return false;
      const n = match[1].length, bn = match[2].length;
      const m = match[3].length, dm = match[4].length;
      return n === bn && m === dm && n !== m;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      // Place vxy spanning the a-b boundary
      const uLen = Math.max(0, n - 1);
      const vLen = 1;
      const xLen = 0;
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Since vxy spans at most p characters, it cannot touch both the aⁿbⁿ segment and the cᵐdᵐ segment simultaneously. Pumping adjusts only one block's count, eventually making n = m — which is NOT in L — contradiction!",
    theoremResult: "not context-free",
    theoremBadge: "not-cfl"
  },


  /* ----------------------------------------------------------
     L = { aⁿbⁿcⁿdⁿeⁿ | n ≥ 1 }  — not CFL
  ---------------------------------------------------------- */
  anbncndnen: {
    name: "L = { aⁿbⁿcⁿdⁿeⁿ | n ≥ 1 }",
    description: "Equal counts of five symbols a, b, c, d, e in order",
    alphabet: ['a', 'b', 'c', 'd', 'e'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(p) + 'c'.repeat(p) + 'd'.repeat(p) + 'e'.repeat(p);
    },

    checkMembership(str) {
      const match = str.match(/^(a*)(b*)(c*)(d*)(e*)$/);
      if (!match) return false;
      const aC = (str.match(/a/g) || []).length;
      const bC = (str.match(/b/g) || []).length;
      const cC = (str.match(/c/g) || []).length;
      const dC = (str.match(/d/g) || []).length;
      const eC = (str.match(/e/g) || []).length;
      return aC === bC && bC === cC && cC === dC && dC === eC && aC > 0;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      const uLen = n;
      const vLen = 1;
      const xLen = Math.max(0, n - 2);
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "The vxy window (≤ p chars) touches at most two of the five symbol blocks. Pumping can never increase all five counts equally — contradiction!",
    theoremResult: "not context-free",
    theoremBadge: "not-cfl"
  },


  /* ----------------------------------------------------------
     L = { aⁿbⁿc | n ≥ 1 }  — not regular
  ---------------------------------------------------------- */
  anbnc: {
    name: "L = { aⁿbⁿc | n ≥ 1 }",
    description: "n a's followed by n b's followed by a single c",
    alphabet: ['a', 'b', 'c'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(p) + 'c';
    },

    checkMembership(str) {
      const match = str.match(/^(a+)(b+)(c)$/);
      if (!match) return false;
      return match[1].length === match[2].length;
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      const uLen = Math.max(0, n - 1);
      const vLen = 1;
      const xLen = 0;
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Since |xy| ≤ p, y falls in the a-block. Pumping y increases the a-count without changing the b-count, so a's and b's are no longer equal — contradiction!",
    theoremResult: "not regular",
    theoremBadge: "not-regular"
  },


  /* ----------------------------------------------------------
     L = { aⁿbⁿaⁿ | n ≥ 1 }  — not regular
  ---------------------------------------------------------- */
  anbnaN: {
    name: "L = { aⁿbⁿaⁿ | n ≥ 1 }",
    description: "n a's, then n b's, then n a's",
    alphabet: ['a', 'b'],

    generateString(p) {
      return 'a'.repeat(p) + 'b'.repeat(p) + 'a'.repeat(p);
    },

    checkMembership(str) {
      const n = str.length / 3;
      if (!Number.isInteger(n) || n < 1) return false;
      return str === 'a'.repeat(n) + 'b'.repeat(n) + 'a'.repeat(n);
    },

    splitRegular(s, p) {
      const yLen = 1; const xLen = p - yLen;
      const x = s.slice(0, xLen);
      const y = s.slice(xLen, xLen + yLen);
      const z = s.slice(xLen + yLen);
      return { parts: { x, y, z }, labels: ['x','y','z'], colors: ['x','y','z'] };
    },

    splitCFL(s, p) {
      const n = p;
      const uLen = Math.max(0, n - 1);
      const vLen = 1;
      const xLen = 0;
      const yLen = 1;
      const u = s.slice(0, uLen);
      const v = s.slice(uLen, uLen + vLen);
      const x = s.slice(uLen + vLen, uLen + vLen + xLen);
      const y = s.slice(uLen + vLen + xLen, uLen + vLen + xLen + yLen);
      const z = s.slice(uLen + vLen + xLen + yLen);
      return { parts: { u, v, x, y, z }, labels: ['u','v','x','y','z'], colors: ['u','v','x','y','z'] };
    },

    pumpRegular(parts, i) { return parts.x + parts.y.repeat(i) + parts.z; },
    pumpCFL(parts, i)     { return parts.u + parts.v.repeat(i) + parts.x + parts.y.repeat(i) + parts.z; },

    proofNote: "Since |xy| ≤ p, y is confined to the first a-block. Pumping increases the leading a-count without changing the b-count or trailing a-count, breaking the triple-equal structure — contradiction!",
    theoremResult: "not regular",
    theoremBadge: "not-regular"
  }
};

// ----------- Helper: primality test -----------
function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}
