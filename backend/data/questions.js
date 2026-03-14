module.exports = [
  {
    id: 'q1',
    title: 'Two Sum',
    difficulty: 'Easy',
    description: 'Given an array of integers nums and a target integer, return the indices of the two numbers that add up to target. You may assume each input has exactly one solution.',
    examples: [{ input: '[2,7,11,15], target=9', output: '[0,1]' }],
    constraints: '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9',
    testCases: [
      { input: '4\n2 7 11 15\n9', expectedOutput: '0 1' },
      { input: '3\n3 2 4\n6',     expectedOutput: '1 2' },
      { input: '2\n3 3\n6',       expectedOutput: '0 1' }
    ]
  },
  {
    id: 'q2',
    title: 'Reverse a String',
    difficulty: 'Easy',
    description: 'Write a function that reverses a string. The input is given as an array of characters. You must do it in-place with O(1) extra memory.',
    examples: [{ input: 'hello', output: 'olleh' }],
    constraints: '1 <= s.length <= 10^5, s[i] is a printable ASCII character',
    testCases: [
      { input: 'hello',   expectedOutput: 'olleh'   },
      { input: 'Hannah',  expectedOutput: 'hannaH'  },
      { input: 'abcde',   expectedOutput: 'edcba'   }
    ]
  },
  {
    id: 'q3',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    description: 'Given a string s containing just the characters (, ), {, }, [ and ], determine if the input string is valid. An input string is valid if open brackets are closed by the same type and in the correct order.',
    examples: [{ input: '()[{}]', output: 'true' }],
    constraints: '1 <= s.length <= 10^4, s consists of parentheses only',
    testCases: [
      { input: '()',      expectedOutput: 'true'  },
      { input: '()[{}]', expectedOutput: 'true'  },
      { input: '(]',     expectedOutput: 'false' },
      { input: '([)]',   expectedOutput: 'false' }
    ]
  },
  {
    id: 'q4',
    title: 'Binary Search',
    difficulty: 'Easy',
    description: 'Given a sorted array of distinct integers and a target value, return the index if found, or -1 otherwise. You must write an algorithm with O(log n) runtime complexity.',
    examples: [{ input: '[-1,0,3,5,9,12], target=9', output: '4' }],
    constraints: '1 <= nums.length <= 10^4, -10^4 < nums[i] <= 10^4, all integers are unique',
    testCases: [
      { input: '6\n-1 0 3 5 9 12\n9', expectedOutput: '4'  },
      { input: '6\n-1 0 3 5 9 12\n2', expectedOutput: '-1' },
      { input: '1\n5\n5',             expectedOutput: '0'  }
    ]
  },
  {
    id: 'q5',
    title: 'Fibonacci Number',
    difficulty: 'Easy',
    description: 'The Fibonacci numbers form a sequence: F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2). Given n, calculate F(n).',
    examples: [{ input: '5', output: '5' }],
    constraints: '0 <= n <= 30',
    testCases: [
      { input: '0',  expectedOutput: '0'  },
      { input: '5',  expectedOutput: '5'  },
      { input: '10', expectedOutput: '55' }
    ]
  }
];
