// Topic content for COGNITARA's demo mode. Every topic carries all three learning approaches,
// so no approach ever renders empty for a topic.

export type Question = {
  id: string;
  topicId: TopicId;
  prompt: string;
  code?: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
};

export type TopicId = "recursion" | "arrays" | "loops" | "functions";

export type Topic = {
  id: TopicId;
  name: string;
  summary: string;
  conceptual: {
    sections: { title: string; body: string }[];
    analogy: string;
    code: string;
  };
  visual: {
    flowTitle: string;
    flow: string[];
    stackTitle: string;
    stack: { label: string; detail: string }[];
    steps: string[];
  };
  practical: {
    examples: { title: string; code: string; output: string }[];
    exercises: string[];
  };
};

export const TOPICS: Topic[] = [
  {
    id: "recursion",
    name: "Recursion",
    summary: "Functions that solve a problem by calling themselves on smaller versions of it.",
    conceptual: {
      sections: [
        { title: "What recursion means", body: "Recursion is when a function calls itself to solve a smaller piece of the same problem. Each call works on a simpler input until the answer is trivial." },
        { title: "Base case", body: "The base case is the condition where the function stops calling itself and returns a direct answer. Without it, the calls never end and Python raises a RecursionError." },
        { title: "Recursive case", body: "The recursive case breaks the problem down and calls the function again with an input that moves closer to the base case." },
        { title: "How recursion works", body: "Every call is pushed onto the call stack. When the base case returns, each waiting call resumes, combines the returned value, and returns in turn — unwinding the stack." },
      ],
      analogy: "Think of a queue of people where you want to know your position. You ask the person in front, who asks the person in front of them, until the first person says \"I'm 1\". Each answer travels back, with everyone adding one.",
      code: `def factorial(n):
    if n == 0:          # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(4))  # 24`,
    },
    visual: {
      flowTitle: "Recursion flow",
      flow: ["Call factorial(n)", "Is n == 0?", "No → return n × factorial(n−1)", "Yes → return 1", "Results multiply on the way back"],
      stackTitle: "Call stack for factorial(3)",
      stack: [
        { label: "factorial(0)", detail: "base case → returns 1" },
        { label: "factorial(1)", detail: "waits → 1 × 1 = 1" },
        { label: "factorial(2)", detail: "waits → 2 × 1 = 2" },
        { label: "factorial(3)", detail: "waits → 3 × 2 = 6" },
      ],
      steps: ["factorial(3) is pushed and calls factorial(2)", "factorial(2) calls factorial(1)", "factorial(1) calls factorial(0)", "factorial(0) hits the base case and returns 1", "Each frame pops, multiplying: 1 → 1 → 2 → 6"],
    },
    practical: {
      examples: [
        { title: "Sum of a list", code: `def total(nums):
    if not nums:
        return 0
    return nums[0] + total(nums[1:])

print(total([3, 5, 2]))`, output: "10" },
        { title: "Fibonacci", code: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print([fib(i) for i in range(7)])`, output: "[0, 1, 1, 2, 3, 5, 8]" },
        { title: "Predict the output", code: `def countdown(n):
    if n == 0:
        print("Go!")
        return
    print(n)
    countdown(n - 1)

countdown(3)`, output: "3\n2\n1\nGo!" },
      ],
      exercises: ["Write power(base, exp) recursively without using **.", "Write a recursive function that reverses a string.", "Count how many times a digit appears in an integer using recursion."],
    },
  },
  {
    id: "arrays",
    name: "Arrays & Lists",
    summary: "Ordered collections that store values by index.",
    conceptual: {
      sections: [
        { title: "What a list is", body: "A Python list is an ordered, mutable collection. Each element sits at an index starting from 0." },
        { title: "Indexing", body: "nums[0] is the first item and nums[-1] is the last. Accessing an index that doesn't exist raises IndexError." },
        { title: "Slicing", body: "nums[a:b] returns a new list from index a up to, but not including, b. Slicing never raises IndexError." },
        { title: "Mutability", body: "Lists can be changed in place with append, insert, pop and assignment. Two names can refer to the same list, so a change through one is visible through the other." },
      ],
      analogy: "A list is like a row of numbered lockers. The locker numbers start at 0, you can open any locker directly by its number, and you can add lockers to the end.",
      code: `nums = [4, 8, 15, 16]
nums.append(23)
print(nums[1], nums[-1])   # 8 23
print(nums[1:3])           # [8, 15]`,
    },
    visual: {
      flowTitle: "Index map",
      flow: ["index 0 → 4", "index 1 → 8", "index 2 → 15", "index 3 → 16", "index 4 → 23"],
      stackTitle: "Two names, one list",
      stack: [
        { label: "a = [1, 2]", detail: "a points to the list object" },
        { label: "b = a", detail: "b points to the same object" },
        { label: "b.append(3)", detail: "the shared list changes" },
        { label: "print(a)", detail: "[1, 2, 3]" },
      ],
      steps: ["Create the list", "Read with an index", "Slice to copy a range", "Mutate in place", "Copy with a[:] to avoid shared changes"],
    },
    practical: {
      examples: [
        { title: "Find the maximum", code: `nums = [7, 2, 9, 4]
best = nums[0]
for n in nums:
    if n > best:
        best = n
print(best)`, output: "9" },
        { title: "Reverse with slicing", code: `print([1, 2, 3, 4][::-1])`, output: "[4, 3, 2, 1]" },
        { title: "Predict the output", code: `a = [1, 2]
b = a
b.append(3)
print(len(a))`, output: "3" },
      ],
      exercises: ["Remove duplicates from a list while keeping order.", "Rotate a list right by k positions.", "Return the second-largest number in a list."],
    },
  },
  {
    id: "loops",
    name: "Loops",
    summary: "Repeating a block of code with for and while.",
    conceptual: {
      sections: [
        { title: "for loops", body: "A for loop runs once for each item of a sequence. range(n) gives 0 up to n−1." },
        { title: "while loops", body: "A while loop keeps running as long as its condition is true. Something inside must eventually make the condition false." },
        { title: "break and continue", body: "break exits the loop immediately; continue skips the rest of the current iteration and moves to the next." },
        { title: "Nested loops", body: "A loop inside a loop runs the inner loop completely for each pass of the outer one, so the total work multiplies." },
      ],
      analogy: "A for loop is like reading every page of a book in order. A while loop is like stirring soup until it boils — you don't know the count in advance, only the condition.",
      code: `for i in range(3):
    print(i)        # 0 1 2

n = 10
while n > 0:
    n -= 4
print(n)            # -2`,
    },
    visual: {
      flowTitle: "while loop flow",
      flow: ["Check condition", "True → run body", "Update variable", "Back to condition", "False → exit loop"],
      stackTitle: "Trace of range(1, 4)",
      stack: [
        { label: "i = 1", detail: "total = 1" },
        { label: "i = 2", detail: "total = 3" },
        { label: "i = 3", detail: "total = 6" },
        { label: "end", detail: "range exhausted" },
      ],
      steps: ["Initialise total = 0", "Take the next value from range", "Add it to total", "Repeat until no values remain", "Print the result"],
    },
    practical: {
      examples: [
        { title: "Sum 1 to 100", code: `total = 0
for i in range(1, 101):
    total += i
print(total)`, output: "5050" },
        { title: "Skip evens", code: `for i in range(6):
    if i % 2 == 0:
        continue
    print(i, end=" ")`, output: "1 3 5" },
        { title: "Predict the output", code: `for i in range(3):
    for j in range(2):
        print(i, j)`, output: "0 0\n0 1\n1 0\n1 1\n2 0\n2 1" },
      ],
      exercises: ["Print a multiplication table for 1–5 with nested loops.", "Use a while loop to find the number of digits in an integer.", "Stop a loop with break at the first number divisible by 7."],
    },
  },
  {
    id: "functions",
    name: "Functions",
    summary: "Reusable blocks of code with parameters and return values.",
    conceptual: {
      sections: [
        { title: "Defining a function", body: "def name(params): creates a function. Its body runs only when the function is called." },
        { title: "Parameters and arguments", body: "Parameters are the names in the definition; arguments are the values passed in a call. Default values make parameters optional." },
        { title: "Return values", body: "return sends a value back to the caller and ends the function. A function with no return gives back None." },
        { title: "Scope", body: "Variables created inside a function are local and disappear when it returns. Code outside cannot see them." },
      ],
      analogy: "A function is like a coffee machine: you put in inputs (beans, water), press the button (call it), and it returns a cup. You don't need to know what happens inside each time.",
      code: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Asha"))           # Hello, Asha!
print(greet("Ravi", "Hi"))     # Hi, Ravi!`,
    },
    visual: {
      flowTitle: "Function call flow",
      flow: ["Caller passes arguments", "Parameters receive values", "Body runs in local scope", "return sends a value back", "Caller continues with the result"],
      stackTitle: "Scope during area(3, 4)",
      stack: [
        { label: "area(3, 4)", detail: "w = 3, h = 4 (local)" },
        { label: "result = w * h", detail: "result = 12 (local)" },
        { label: "return result", detail: "frame removed" },
        { label: "global", detail: "x = 12, w and h not visible" },
      ],
      steps: ["Python reads the def and stores the function", "A call creates a new local frame", "Arguments bind to parameters", "The body runs and hits return", "The frame is discarded; the value flows back"],
    },
    practical: {
      examples: [
        { title: "Is it even?", code: `def is_even(n):
    return n % 2 == 0

print(is_even(10), is_even(7))`, output: "True False" },
        { title: "No return", code: `def show(x):
    print(x)

result = show(5)
print(result)`, output: "5\nNone" },
        { title: "Predict the output", code: `def add(a, b=2):
    return a + b

print(add(3), add(3, 3))`, output: "5 6" },
      ],
      exercises: ["Write a function that returns the average of a list.", "Write celsius_to_fahrenheit with a rounding parameter that defaults to 1.", "Write a function that returns both min and max of a list as a tuple."],
    },
  },
];

const q = (
  id: string,
  topicId: TopicId,
  prompt: string,
  options: [string, string, string, string],
  answer: 0 | 1 | 2 | 3,
  explanation: string,
  code?: string,
): Question => (code ? { id, topicId, prompt, options, answer, explanation, code } : { id, topicId, prompt, options, answer, explanation });

export const ASSESSMENT: Question[] = [
  q("a-r1", "recursion", "What stops a recursive function from calling itself forever?", ["A loop counter", "The base case", "The return type", "The call stack size"], 1, "The base case returns a direct answer without another recursive call."),
  q("a-r2", "recursion", "What does this print?", ["6", "3", "9", "Error"], 0, "f(3) = 3 + f(2) = 3 + 2 + f(1) = 3 + 2 + 1 = 6.", `def f(n):
    if n == 1:
        return 1
    return n + f(n - 1)
print(f(3))`),
  q("a-r3", "recursion", "Where are pending recursive calls stored?", ["The heap", "A global list", "The call stack", "The CPU cache"], 2, "Each call gets a frame on the call stack, which unwinds as calls return."),
  q("a-a1", "arrays", "What is nums[-1] for nums = [2, 4, 6]?", ["2", "4", "6", "IndexError"], 2, "Negative indexes count from the end, so -1 is the last element."),
  q("a-a2", "arrays", "What does [10, 20, 30, 40][1:3] return?", ["[10, 20]", "[20, 30]", "[20, 30, 40]", "[30, 40]"], 1, "Slicing includes the start index and excludes the end index."),
  q("a-a3", "arrays", "After b = a; b.append(9), what happens to a?", ["Nothing", "a also contains 9", "a becomes empty", "Error"], 1, "b and a name the same list object, so the change is shared."),
  q("a-l1", "loops", "How many times does for i in range(2, 6) run?", ["3", "4", "5", "6"], 1, "range(2, 6) yields 2, 3, 4, 5 — four values."),
  q("a-l2", "loops", "What does continue do inside a loop?", ["Exits the loop", "Skips to the next iteration", "Restarts the loop", "Pauses execution"], 1, "continue skips the rest of the current iteration."),
  q("a-l3", "loops", "What is printed?", ["0", "1", "-1", "Infinite loop"], 2, "n goes 5 → 3 → 1 → -1, then the condition n > 0 is false.", `n = 5
while n > 0:
    n -= 2
print(n)`),
  q("a-f1", "functions", "What does a function return if it has no return statement?", ["0", "An empty string", "None", "An error"], 2, "Python functions return None by default."),
  q("a-f2", "functions", "What is printed?", ["3", "5", "7", "Error"], 2, "b keeps its default of 5, so 2 + 5 = 7.", `def add(a, b=5):
    return a + b
print(add(2))`),
  q("a-f3", "functions", "A variable created inside a function is…", ["Global", "Local to that function", "Shared by all functions", "Constant"], 1, "Variables assigned inside a function are local to it."),
];

export const PRACTICE: Question[] = [
  q("p-r1", "recursion", "Which is the correct base case for sum_to(n) = n + sum_to(n-1)?", ["if n == 0: return 0", "if n > 0: return n", "while n: n -= 1", "return sum_to(n)"], 0, "Summing down to 0 returns 0, which stops the recursion cleanly."),
  q("p-r2", "recursion", "What does this print?", ["abc", "cba", "a", "Error"], 1, "Each call puts the first character after the reversed rest, giving 'cba'.", `def rev(s):
    if s == "":
        return ""
    return rev(s[1:]) + s[0]
print(rev("abc"))`),
  q("p-r3", "recursion", "Missing a base case usually causes…", ["A SyntaxError", "A RecursionError", "A TypeError", "The function returns None"], 1, "Calls keep stacking until Python's recursion limit is hit."),
  q("p-a1", "arrays", "What does [1, 2, 3][::-1] return?", ["[1, 2, 3]", "[3, 2, 1]", "[3]", "Error"], 1, "A step of -1 walks the list backwards."),
  q("p-a2", "arrays", "Which creates an independent copy of list a?", ["b = a", "b = a[:]", "b == a", "b = a.append()"], 1, "Slicing the whole list creates a new list object."),
  q("p-a3", "arrays", "len([[1, 2], [3]]) is…", ["1", "2", "3", "4"], 1, "The outer list has two elements, each itself a list."),
  q("p-l1", "loops", "What does this print?", ["0 1 2", "1 2", "0 1", "0 1 2 3"], 2, "break exits as soon as i reaches 2, so only 0 and 1 print.", `for i in range(4):
    if i == 2:
        break
    print(i, end=" ")`),
  q("p-l2", "loops", "How many lines does a 3×4 nested loop print (one print in the inner body)?", ["7", "12", "3", "4"], 1, "The inner loop runs 4 times for each of 3 outer passes: 12."),
  q("p-l3", "loops", "Which loop fits 'repeat until the user types quit'?", ["for i in range(10)", "while answer != 'quit'", "for answer in 'quit'", "if answer == 'quit'"], 1, "The number of repeats isn't known, so a condition-driven while loop fits."),
  q("p-f1", "functions", "What is printed?", ["10", "None", "5", "Error"], 1, "double prints nothing and has no return, so x is None.", `def double(n):
    n * 2
x = double(5)
print(x)`),
  q("p-f2", "functions", "In def area(w, h):, w and h are…", ["Arguments", "Parameters", "Return values", "Globals"], 1, "Names in the definition are parameters; values passed in a call are arguments."),
  q("p-f3", "functions", "What does return do?", ["Prints a value", "Sends a value back and ends the function", "Restarts the function", "Declares a variable"], 1, "return hands a value to the caller and exits the function immediately."),
];

export const topicById = (id: TopicId): Topic => {
  const t = TOPICS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown topic ${id}`);
  return t;
};

export type Approach = "conceptual" | "visual" | "practical";
export const APPROACHES: { id: Approach; name: string; tagline: string; description: string }[] = [
  { id: "conceptual", name: "Conceptual Learning", tagline: "Understand the why", description: "Understand concepts through structured explanations, definitions, fundamentals and relatable examples." },
  { id: "visual", name: "Visual Learning", tagline: "See how it flows", description: "Understand difficult concepts through diagrams, flowcharts, illustrations and visual representations." },
  { id: "practical", name: "Practical Learning", tagline: "Learn by doing", description: "Strengthen knowledge through coding examples, solved problems, exercises and hands-on practice." },
];
