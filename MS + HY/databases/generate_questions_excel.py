import pandas as pd
import random

# Define categories
categories = ["Java", "React", "Python", "SQL", "JavaScript"]

# Define difficulties
difficulties = ["Easy", "Medium", "Hard"]

# Questions database for each category
questions_db = {
    "Java": [
        # Easy Questions (1-20)
        ("Which keyword is used to inherit a class in Java?", "extends", "implements", "inherits", "super", "A"),
        ("What is the default value of a boolean variable?", "true", "false", "null", "0", "B"),
        ("Which method is the entry point of a Java program?", "main()", "start()", "init()", "run()", "A"),
        ("What is the size of int in Java?", "16 bits", "32 bits", "64 bits", "8 bits", "B"),
        ("Which keyword is used to create an object in Java?", "new", "create", "object", "instance", "A"),
        ("What is the parent class of all Java classes?", "Object", "Class", "Super", "Parent", "A"),
        ("Which access modifier allows access within the same package?", "private", "public", "protected", "default", "D"),
        ("What is used to handle exceptions in Java?", "try-catch", "if-else", "switch", "loop", "A"),
        ("Which keyword is used to define a constant in Java?", "const", "final", "static", "constant", "B"),
        ("What is the output of: System.out.println(5/2)?", "2.5", "2", "3", "2.0", "B"),
        ("Which collection class allows duplicate elements?", "Set", "List", "Map", "Queue", "B"),
        ("What is the superclass of Exception?", "Error", "Throwable", "RuntimeException", "Object", "B"),
        ("Which keyword is used to prevent method overriding?", "final", "static", "private", "abstract", "A"),
        ("What is the default value of a String variable?", "null", '""', "undefined", "empty", "A"),
        ("Which operator is used for object comparison in Java?", "==", "equals()", "compare()", "match()", "B"),
        ("What is the purpose of the 'this' keyword?", "Refer to current object", "Refer to parent class", "Refer to super class", "Refer to static method", "A"),
        ("Which interface does ArrayList implement?", "List", "Set", "Map", "Queue", "A"),
        ("What is the output of: 'Hello' + 'World'?", "HelloWorld", "Hello World", "Hello+World", "Error", "A"),
        ("Which method is used to get the length of a String?", "length()", "size()", "getLength()", "count()", "A"),
        ("What is the purpose of the 'static' keyword?", "Class-level members", "Instance members", "Local variables", "Parameters", "A"),
        
        # Medium Questions (21-35)
        ("What is method overloading?", "Same method name, different parameters", "Same method name, same parameters", "Different method name", "Method with no parameters", "A"),
        ("Which collection guarantees no duplicates?", "List", "Set", "Map", "ArrayList", "B"),
        ("What is the difference between == and equals()?", "== compares references, equals() compares values", "== compares values, equals() compares references", "Both are same", "Both compare references", "A"),
        ("What is a wrapper class?", "Class that wraps primitive types", "Class that wraps objects", "Class that wraps methods", "Class that wraps variables", "A"),
        ("What is the purpose of the 'super' keyword?", "Refer to parent class", "Refer to current class", "Refer to child class", "Refer to static class", "A"),
        ("Which exception is thrown when dividing by zero?", "ArithmeticException", "NullPointerException", "ArrayIndexOutOfBoundsException", "NumberFormatException", "A"),
        ("What is the difference between String and StringBuffer?", "String is immutable, StringBuffer is mutable", "String is mutable, StringBuffer is immutable", "Both are immutable", "Both are mutable", "A"),
        ("What is a constructor?", "Method that initializes objects", "Method that destroys objects", "Method that returns values", "Method that throws exceptions", "A"),
        ("What is method overriding?", "Child class redefines parent method", "Parent class redefines child method", "Same class redefines method", "Static method redefinition", "A"),
        ("What is the purpose of the 'abstract' keyword?", "Cannot be instantiated", "Can be instantiated", "Must be instantiated", "Optional instantiation", "A"),
        ("Which interface is used for sorting?", "Comparable", "Comparator", "Sortable", "Orderable", "A"),
        ("What is the difference between ArrayList and LinkedList?", "ArrayList uses array, LinkedList uses nodes", "Both use arrays", "Both use nodes", "No difference", "A"),
        ("What is a thread?", "Lightweight process", "Heavyweight process", "Method", "Variable", "A"),
        ("What is the purpose of synchronized keyword?", "Thread safety", "Memory management", "Exception handling", "Garbage collection", "A"),
        ("What is garbage collection?", "Automatic memory management", "Manual memory management", "Memory allocation", "Memory deallocation", "A"),
        
        # Hard Questions (36-50)
        ("What is the difference between checked and unchecked exceptions?", "Checked must be handled, unchecked need not", "Unchecked must be handled, checked need not", "Both must be handled", "Neither needs handling", "A"),
        ("What is the purpose of the volatile keyword?", "Variable visibility across threads", "Variable mutability", "Variable immutability", "Variable scope", "A"),
        ("What is the diamond problem in Java?", "Multiple inheritance ambiguity", "Single inheritance issue", "Polymorphism problem", "Encapsulation issue", "A"),
        ("What is the purpose of the transient keyword?", "Exclude from serialization", "Include in serialization", "Make variable static", "Make variable final", "A"),
        ("What is reflection in Java?", "Runtime class inspection", "Compile-time class inspection", "Class compilation", "Class execution", "A"),
        ("What is the difference between HashMap and Hashtable?", "HashMap is not synchronized, Hashtable is", "Hashtable is not synchronized, HashMap is", "Both are synchronized", "Both are not synchronized", "A"),
        ("What is the purpose of the clone() method?", "Create object copy", "Create object reference", "Delete object", "Modify object", "A"),
        ("What is the difference between shallow and deep copy?", "Shallow copies references, deep copies values", "Deep copies references, shallow copies values", "Both are same", "No difference", "A"),
        ("What is the purpose of the assert keyword?", "Debugging and testing", "Exception handling", "Memory management", "Thread synchronization", "A"),
        ("What is the difference between wait() and sleep()?", "wait() releases lock, sleep() does not", "sleep() releases lock, wait() does not", "Both release lock", "Neither releases lock", "A"),
        ("What is the purpose of the yield() method?", "Pause current thread", "Stop current thread", "Start new thread", "Join threads", "A"),
        ("What is the difference between Runnable and Callable?", "Callable returns value, Runnable does not", "Runnable returns value, Callable does not", "Both return values", "Neither returns value", "A"),
        ("What is the purpose of the ExecutorService?", "Thread pool management", "Thread creation", "Thread destruction", "Thread synchronization", "A"),
        ("What is the difference between ConcurrentHashMap and HashMap?", "ConcurrentHashMap is thread-safe", "HashMap is thread-safe", "Both are thread-safe", "Neither is thread-safe", "A"),
        ("What is the purpose of the ForkJoinPool?", "Parallel processing", "Sequential processing", "Serial processing", "Concurrent processing", "A"),
    ],
    
    "React": [
        # Easy Questions (1-20)
        ("What is JSX?", "JavaScript XML", "JavaScript Extension", "Java Syntax XML", "JSON XML", "A"),
        ("Which hook is used to manage state in functional components?", "useState", "useEffect", "useContext", "useReducer", "A"),
        ("What is the purpose of useEffect hook?", "Handle side effects", "Manage state", "Handle events", "Create components", "A"),
        ("Which method is used to render React components?", "render()", "display()", "show()", "paint()", "A"),
        ("What is a React component?", "Reusable UI element", "JavaScript function", "HTML element", "CSS class", "A"),
        ("Which hook is used for context in React?", "useContext", "useState", "useEffect", "useReducer", "A"),
        ("What is the purpose of props?", "Pass data to components", "Receive data from components", "Store state", "Handle events", "A"),
        ("Which lifecycle method runs after component mounts?", "componentDidMount", "componentWillMount", "componentDidUpdate", "componentWillUnmount", "A"),
        ("What is the virtual DOM?", "JavaScript representation of DOM", "HTML representation", "CSS representation", "JSON representation", "A"),
        ("Which method is used to update state in class components?", "setState()", "updateState()", "changeState()", "modifyState()", "A"),
        ("What is the purpose of keys in React lists?", "Identify elements uniquely", "Style elements", "Animate elements", "Hide elements", "A"),
        ("Which hook is used for memoization?", "useMemo", "useState", "useEffect", "useCallback", "A"),
        ("What is the purpose of useCallback hook?", "Memoize functions", "Memoize values", "Manage state", "Handle effects", "A"),
        ("Which method is used to handle events in React?", "onClick", "handleClick", "clickHandler", "eventClick", "A"),
        ("What is the purpose of React Router?", "Navigation", "State management", "Styling", "Animation", "A"),
        ("Which hook is used for routing in React?", "useNavigate", "useRoute", "useRouter", "useLink", "A"),
        ("What is the purpose of useRef hook?", "Access DOM elements", "Manage state", "Handle effects", "Create components", "A"),
        ("Which method is used to conditionally render in React?", "Ternary operator", "If statement", "Switch statement", "For loop", "A"),
        ("What is the purpose of Fragment in React?", "Group elements without wrapper", "Style elements", "Animate elements", "Hide elements", "A"),
        ("Which hook is used for reducer pattern?", "useReducer", "useState", "useEffect", "useContext", "A"),
        
        # Medium Questions (21-35)
        ("What is the difference between controlled and uncontrolled components?", "Controlled uses state, uncontrolled uses refs", "Uncontrolled uses state, controlled uses refs", "Both use state", "Both use refs", "A"),
        ("What is the purpose of React.memo?", "Prevent unnecessary re-renders", "Force re-renders", "Manage state", "Handle effects", "A"),
        ("What is the difference between useState and useReducer?", "useReducer for complex state, useState for simple", "useState for complex state, useReducer for simple", "Both are same", "No difference", "A"),
        ("What is the purpose of useLayoutEffect?", "Synchronous effect after DOM updates", "Asynchronous effect", "Before DOM updates", "During DOM updates", "A"),
        ("What is the difference between props and state?", "Props are immutable, state is mutable", "State is immutable, props are mutable", "Both are immutable", "Both are mutable", "A"),
        ("What is the purpose of Error Boundaries?", "Catch JavaScript errors", "Catch CSS errors", "Catch HTML errors", "Catch network errors", "A"),
        ("What is the difference between class and functional components?", "Functional use hooks, class use lifecycle", "Class use hooks, functional use lifecycle", "Both use hooks", "Both use lifecycle", "A"),
        ("What is the purpose of custom hooks?", "Reuse stateful logic", "Reuse components", "Reuse styles", "Reuse animations", "A"),
        ("What is the difference between shallow and deep comparison?", "Shallow compares references, deep compares values", "Deep compares references, shallow compares values", "Both are same", "No difference", "A"),
        ("What is the purpose of useImperativeHandle?", "Customize ref value", "Customize state value", "Customize prop value", "Customize effect value", "A"),
        ("What is the difference between React.memo and useMemo?", "React.memo for components, useMemo for values", "useMemo for components, React.memo for values", "Both are same", "No difference", "A"),
        ("What is the purpose of Suspense?", "Handle async rendering", "Handle sync rendering", "Handle state", "Handle effects", "A"),
        ("What is the difference between useEffect and useLayoutEffect?", "useLayoutEffect runs synchronously", "useEffect runs synchronously", "Both run asynchronously", "Both run synchronously", "A"),
        ("What is the purpose of lazy loading?", "Load components on demand", "Load all components", "Load styles", "Load scripts", "A"),
        ("What is the difference between forwardRef and useRef?", "forwardRef passes ref to child, useRef creates ref", "useRef passes ref to child, forwardRef creates ref", "Both are same", "No difference", "A"),
        
        # Hard Questions (36-50)
        ("What is the purpose of React Fiber?", "Reconciliation algorithm", "Rendering algorithm", "Styling algorithm", "Animation algorithm", "A"),
        ("What is the difference between reconciliation and rendering?", "Reconciliation finds changes, rendering applies them", "Rendering finds changes, reconciliation applies them", "Both are same", "No difference", "A"),
        ("What is the purpose of useTransition?", "Mark non-urgent updates", "Mark urgent updates", "Mark all updates", "Mark no updates", "A"),
        ("What is the difference between useDeferredValue and useMemo?", "useDeferredValue defers updates, useMemo memoizes", "useMemo defers updates, useDeferredValue memoizes", "Both are same", "No difference", "A"),
        ("What is the purpose of React Server Components?", "Render on server", "Render on client", "Render on both", "Render on neither", "A"),
        ("What is the difference between hydration and rendering?", "Hydration attaches event listeners, rendering creates DOM", "Rendering attaches event listeners, hydration creates DOM", "Both are same", "No difference", "A"),
        ("What is the purpose of useId?", "Generate unique IDs", "Generate random IDs", "Generate sequential IDs", "Generate duplicate IDs", "A"),
        ("What is the difference between useSyncExternalStore and useState?", "useSyncExternalStore syncs with external store", "useState syncs with external store", "Both are same", "No difference", "A"),
        ("What is the purpose of useInsertionEffect?", "Inject styles before layout", "Inject styles after layout", "Inject scripts", "Inject HTML", "A"),
        ("What is the difference between concurrent and legacy mode?", "Concurrent allows interruption, legacy does not", "Legacy allows interruption, concurrent does not", "Both allow interruption", "Neither allows interruption", "A"),
        ("What is the purpose of startTransition?", "Mark non-urgent state updates", "Mark urgent state updates", "Mark all updates", "Mark no updates", "A"),
        ("What is the difference between automatic and manual batching?", "Automatic batches all updates, manual batches some", "Manual batches all updates, automatic batches some", "Both are same", "No difference", "A"),
        ("What is the purpose of useOptimistic?", "Optimistic UI updates", "Pessimistic UI updates", "Neutral UI updates", "No UI updates", "A"),
        ("What is the difference between useFormStatus and useFormState?", "useFormStatus for status, useFormState for state", "useFormState for status, useFormStatus for state", "Both are same", "No difference", "A"),
        ("What is the purpose of React Compiler?", "Optimize React code automatically", "Compile React to JavaScript", "Minify React code", "Bundle React code", "A"),
    ],
    
    "Python": [
        # Easy Questions (1-20)
        ("What is Python?", "Programming language", "Database", "Framework", "Library", "A"),
        ("Which keyword is used to define a function in Python?", "def", "function", "define", "func", "A"),
        ("What is the output of: print(2 ** 3)?", "8", "6", "5", "9", "A"),
        ("Which data type is mutable in Python?", "list", "tuple", "string", "int", "A"),
        ("What is the purpose of indentation in Python?", "Define code blocks", "Make code readable", "Add comments", "Import modules", "A"),
        ("Which operator is used for floor division?", "//", "/", "%", "**", "A"),
        ("What is the output of: 'hello'[1:3]?", "el", "he", "lo", "ell", "A"),
        ("Which method is used to add an element to a list?", "append()", "add()", "insert()", "push()", "A"),
        ("What is the purpose of len() function?", "Get length", "Get last element", "Get first element", "Get sum", "A"),
        ("Which keyword is used for loops in Python?", "for", "loop", "while", "repeat", "A"),
        ("What is the output of: 3 == '3'?", "False", "True", "Error", "None", "A"),
        ("Which data structure is used for key-value pairs?", "dict", "list", "tuple", "set", "A"),
        ("What is the purpose of range() function?", "Generate sequence of numbers", "Generate random numbers", "Generate strings", "Generate lists", "A"),
        ("Which operator is used for membership testing?", "in", "contains", "has", "member", "A"),
        ("What is the output of: bool(0)?", "False", "True", "0", "None", "A"),
        ("Which method is used to remove an element from a list?", "remove()", "delete()", "pop()", "clear()", "A"),
        ("What is the purpose of str() function?", "Convert to string", "Convert to int", "Convert to float", "Convert to list", "A"),
        ("Which keyword is used for conditional statements?", "if", "when", "case", "switch", "A"),
        ("What is the output of: [1, 2, 3] * 2?", "[1, 2, 3, 1, 2, 3]", "[2, 4, 6]", "[1, 2, 3, 2]", "Error", "A"),
        ("Which method is used to find the index of an element?", "index()", "find()", "search()", "locate()", "A"),
        
        # Medium Questions (21-35)
        ("What is the difference between list and tuple?", "List is mutable, tuple is immutable", "Tuple is mutable, list is immutable", "Both are mutable", "Both are immutable", "A"),
        ("What is a lambda function?", "Anonymous function", "Named function", "Built-in function", "User-defined function", "A"),
        ("What is the purpose of __init__ method?", "Constructor", "Destructor", "Getter", "Setter", "A"),
        ("What is the difference between == and is?", "== compares values, is compares identities", "is compares values, == compares identities", "Both are same", "No difference", "A"),
        ("What is list comprehension?", "Concise way to create lists", "Way to delete lists", "Way to sort lists", "Way to merge lists", "A"),
        ("What is the purpose of *args?", "Variable positional arguments", "Variable keyword arguments", "Fixed arguments", "No arguments", "A"),
        ("What is the difference between append() and extend()?", "append adds one element, extend adds multiple", "extend adds one element, append adds multiple", "Both are same", "No difference", "A"),
        ("What is the purpose of **kwargs?", "Variable keyword arguments", "Variable positional arguments", "Fixed arguments", "No arguments", "A"),
        ("What is a generator?", "Function that yields values", "Function that returns values", "Function that prints values", "Function that stores values", "A"),
        ("What is the difference between shallow and deep copy?", "Shallow copies references, deep copies values", "Deep copies references, shallow copies values", "Both are same", "No difference", "A"),
        ("What is the purpose of decorators?", "Modify function behavior", "Delete functions", "Create functions", "Call functions", "A"),
        ("What is the difference between __str__ and __repr__?", "__str__ for users, __repr__ for developers", "__repr__ for users, __str__ for developers", "Both are same", "No difference", "A"),
        ("What is the purpose of context managers?", "Resource management", "Memory management", "File management", "Database management", "A"),
        ("What is the difference between iterable and iterator?", "Iterable has __iter__, iterator has __next__", "Iterator has __iter__, iterable has __next__", "Both are same", "No difference", "A"),
        ("What is the purpose of __name__ == '__main__'?", "Run code when script is executed directly", "Run code when imported", "Run code always", "Never run code", "A"),
        
        # Hard Questions (36-50)
        ("What is the Global Interpreter Lock (GIL)?", "Mechanism that allows only one thread at a time", "Mechanism that allows multiple threads", "Memory management", "Garbage collection", "A"),
        ("What is the difference between multiprocessing and threading?", "multiprocessing uses separate processes, threading uses threads", "threading uses separate processes, multiprocessing uses threads", "Both are same", "No difference", "A"),
        ("What is the purpose of metaclasses?", "Create classes", "Delete classes", "Modify classes", "Import classes", "A"),
        ("What is the difference between __new__ and __init__?", "__new__ creates object, __init__ initializes it", "__init__ creates object, __new__ initializes it", "Both are same", "No difference", "A"),
        ("What is the purpose of descriptors?", "Control attribute access", "Control method access", "Control class access", "Control module access", "A"),
        ("What is the difference between __getattr__ and __getattribute__?", "__getattribute__ always called, __getattr__ only if missing", "__getattr__ always called, __getattribute__ only if missing", "Both are same", "No difference", "A"),
        ("What is the purpose of __slots__?", "Optimize memory usage", "Optimize speed", "Optimize readability", "Optimize syntax", "A"),
        ("What is the difference between property and descriptor?", "property is simpler, descriptor is more flexible", "descriptor is simpler, property is more flexible", "Both are same", "No difference", "A"),
        ("What is the purpose of __call__ method?", "Make object callable", "Make object iterable", "Make object printable", "Make object hashable", "A"),
        ("What is the difference between async and await?", "async defines coroutine, await pauses execution", "await defines coroutine, async pauses execution", "Both are same", "No difference", "A"),
        ("What is the purpose of asyncio?", "Asynchronous I/O", "Synchronous I/O", "File I/O", "Database I/O", "A"),
        ("What is the difference between coroutine and generator?", "Coroutine uses await, generator uses yield", "Generator uses await, coroutine uses yield", "Both are same", "No difference", "A"),
        ("What is the purpose of type hints?", "Specify variable types", "Specify function types", "Specify class types", "All of the above", "D"),
        ("What is the difference between typing and type hints?", "typing is module, type hints are syntax", "type hints are module, typing is syntax", "Both are same", "No difference", "A"),
        ("What is the purpose of dataclasses?", "Simplify class creation", "Simplify function creation", "Simplify module creation", "Simplify package creation", "A"),
    ],
    
    "SQL": [
        # Easy Questions (1-20)
        ("What does SQL stand for?", "Structured Query Language", "Simple Query Language", "Standard Query Language", "Sequential Query Language", "A"),
        ("Which keyword is used to retrieve data from a database?", "SELECT", "GET", "FETCH", "RETRIEVE", "A"),
        ("Which clause is used to filter records?", "WHERE", "FILTER", "CONDITION", "IF", "A"),
        ("Which keyword is used to sort results?", "ORDER BY", "SORT BY", "ARRANGE BY", "GROUP BY", "A"),
        ("Which function is used to count rows?", "COUNT()", "SUM()", "AVG()", "MAX()", "A"),
        ("Which keyword is used to combine rows from multiple tables?", "JOIN", "MERGE", "COMBINE", "UNION", "A"),
        ("Which clause is used to group rows?", "GROUP BY", "ORDER BY", "SORT BY", "ARRANGE BY", "A"),
        ("Which keyword is used to insert data?", "INSERT", "ADD", "CREATE", "UPDATE", "A"),
        ("Which keyword is used to modify data?", "UPDATE", "MODIFY", "CHANGE", "ALTER", "A"),
        ("Which keyword is used to delete data?", "DELETE", "REMOVE", "DROP", "TRUNCATE", "A"),
        ("Which operator is used for pattern matching?", "LIKE", "MATCH", "FIND", "SEARCH", "A"),
        ("Which keyword is used to remove duplicates?", "DISTINCT", "UNIQUE", "DIFFERENT", "SINGLE", "A"),
        ("Which function returns the maximum value?", "MAX()", "MIN()", "AVG()", "SUM()", "A"),
        ("Which function returns the minimum value?", "MIN()", "MAX()", "AVG()", "SUM()", "A"),
        ("Which function calculates the average?", "AVG()", "SUM()", "COUNT()", "TOTAL()", "A"),
        ("Which keyword is used to create a table?", "CREATE TABLE", "MAKE TABLE", "BUILD TABLE", "NEW TABLE", "A"),
        ("Which keyword is used to delete a table?", "DROP TABLE", "DELETE TABLE", "REMOVE TABLE", "ERASE TABLE", "A"),
        ("Which clause is used with aggregate functions?", "HAVING", "WHERE", "GROUP BY", "ORDER BY", "A"),
        ("Which join returns all rows from both tables?", "FULL OUTER JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "A"),
        ("Which keyword is used to combine results from multiple SELECT statements?", "UNION", "JOIN", "MERGE", "COMBINE", "A"),
        
        # Medium Questions (21-35)
        ("What is the difference between WHERE and HAVING?", "WHERE filters before grouping, HAVING after", "HAVING filters before grouping, WHERE after", "Both are same", "No difference", "A"),
        ("What is a primary key?", "Unique identifier for a row", "Foreign key", "Index", "Constraint", "A"),
        ("What is a foreign key?", "Reference to another table's primary key", "Primary key", "Index", "Constraint", "A"),
        ("What is the difference between INNER JOIN and LEFT JOIN?", "INNER returns matching rows, LEFT returns all left rows", "LEFT returns matching rows, INNER returns all left rows", "Both are same", "No difference", "A"),
        ("What is normalization?", "Organizing data to reduce redundancy", "Organizing data to increase redundancy", "Deleting data", "Copying data", "A"),
        ("What is the difference between DELETE and TRUNCATE?", "DELETE can be rolled back, TRUNCATE cannot", "TRUNCATE can be rolled back, DELETE cannot", "Both are same", "No difference", "A"),
        ("What is an index?", "Structure that improves query performance", "Structure that stores data", "Structure that deletes data", "Structure that updates data", "A"),
        ("What is the difference between UNION and UNION ALL?", "UNION removes duplicates, UNION ALL keeps them", "UNION ALL removes duplicates, UNION keeps them", "Both are same", "No difference", "A"),
        ("What is a subquery?", "Query within another query", "Query outside another query", "Standalone query", "Nested query", "A"),
        ("What is the difference between EXISTS and IN?", "EXISTS checks existence, IN checks membership", "IN checks existence, EXISTS checks membership", "Both are same", "No difference", "A"),
        ("What is a view?", "Virtual table based on query result", "Physical table", "Temporary table", "Index table", "A"),
        ("What is the difference between stored procedure and function?", "Procedure does not return value, function does", "Function does not return value, procedure does", "Both are same", "No difference", "A"),
        ("What is a transaction?", "Group of operations as single unit", "Single operation", "Multiple operations", "No operations", "A"),
        ("What is ACID?", "Properties of transactions", "Properties of tables", "Properties of indexes", "Properties of views", "A"),
        ("What is the difference between COMMIT and ROLLBACK?", "COMMIT saves changes, ROLLBACK undoes them", "ROLLBACK saves changes, COMMIT undoes them", "Both are same", "No difference", "A"),
        
        # Hard Questions (36-50)
        ("What is the difference between clustered and non-clustered index?", "Clustered determines physical order, non-clustered does not", "Non-clustered determines physical order, clustered does not", "Both are same", "No difference", "A"),
        ("What is deadlock?", "Two transactions waiting for each other", "One transaction waiting", "No transactions", "Multiple transactions", "A"),
        ("What is the difference between 1NF, 2NF, and 3NF?", "Each removes more redundancy", "Each adds more redundancy", "All are same", "No difference", "A"),
        ("What is a trigger?", "Procedure that runs automatically on event", "Procedure that runs manually", "Procedure that never runs", "Procedure that runs on schedule", "A"),
        ("What is the difference between correlated and non-correlated subquery?", "Correlated references outer query, non-correlated does not", "Non-correlated references outer query, correlated does not", "Both are same", "No difference", "A"),
        ("What is query optimization?", "Improving query performance", "Improving query syntax", "Improving query readability", "Improving query structure", "A"),
        ("What is the difference between materialized and non-materialized view?", "Materialized stores data, non-materialized does not", "Non-materialized stores data, materialized does not", "Both are same", "No difference", "A"),
        ("What is a cursor?", "Database object to iterate through result set", "Database object to store data", "Database object to delete data", "Database object to update data", "A"),
        ("What is the difference between lock and latch?", "Lock for transactions, latch for memory", "Latch for transactions, lock for memory", "Both are same", "No difference", "A"),
        ("What is query execution plan?", "Steps database takes to execute query", "Steps to write query", "Steps to optimize query", "Steps to delete query", "A"),
        ("What is the difference between B-tree and hash index?", "B-tree for range queries, hash for equality", "Hash for range queries, B-tree for equality", "Both are same", "No difference", "A"),
        ("What is database sharding?", "Horizontal partitioning of data", "Vertical partitioning of data", "Deleting data", "Copying data", "A"),
        ("What is the difference between OLTP and OLAP?", "OLTP for transactions, OLAP for analysis", "OLAP for transactions, OLTP for analysis", "Both are same", "No difference", "A"),
        ("What is database replication?", "Copying data to multiple locations", "Deleting data", "Updating data", "Querying data", "A"),
        ("What is the difference between synchronous and asynchronous replication?", "Synchronous waits for confirmation, asynchronous does not", "Asynchronous waits for confirmation, synchronous does not", "Both are same", "No difference", "A"),
    ],
    
    "JavaScript": [
        # Easy Questions (1-20)
        ("What is JavaScript?", "Programming language", "Markup language", "Style language", "Database", "A"),
        ("Which keyword is used to declare a variable?", "var, let, const", "variable", "declare", "set", "A"),
        ("What is the output of: console.log(typeof null)?", "object", "null", "undefined", "boolean", "A"),
        ("Which operator is used for strict equality?", "===", "==", "=", "!=", "A"),
        ("What is the purpose of console.log()?", "Print to console", "Print to screen", "Print to file", "Print to database", "A"),
        ("Which method is used to add an element to an array?", "push()", "add()", "append()", "insert()", "A"),
        ("What is the output of: '5' + 3?", "'53'", "8", "53", "Error", "A"),
        ("Which keyword is used for functions?", "function", "func", "def", "fn", "A"),
        ("What is the purpose of return statement?", "Return value from function", "Exit function", "Continue function", "Start function", "A"),
        ("Which method is used to remove the last element from an array?", "pop()", "remove()", "delete()", "shift()", "A"),
        ("What is the output of: Boolean(0)?", "false", "true", "0", "undefined", "A"),
        ("Which method is used to find an element in an array?", "find()", "search()", "locate()", "get()", "A"),
        ("What is the purpose of parseInt()?", "Convert string to integer", "Convert integer to string", "Convert to float", "Convert to boolean", "A"),
        ("Which operator is used for logical AND?", "&&", "&", "and", "AND", "A"),
        ("What is the output of: [] == []?", "false", "true", "[]", "Error", "A"),
        ("Which method is used to iterate over an array?", "forEach()", "loop()", "iterate()", "repeat()", "A"),
        ("What is the purpose of JSON.parse()?", "Parse JSON string", "Stringify JSON", "Create JSON", "Delete JSON", "A"),
        ("Which keyword is used for loops?", "for, while", "loop", "repeat", "iterate", "A"),
        ("What is the output of: typeof undefined?", "undefined", "null", "object", "string", "A"),
        ("Which method is used to join array elements into a string?", "join()", "concat()", "merge()", "combine()", "A"),
        
        # Medium Questions (21-35)
        ("What is the difference between var, let, and const?", "var function-scoped, let/const block-scoped", "let/const function-scoped, var block-scoped", "All are same", "No difference", "A"),
        ("What is closure?", "Function with access to outer scope", "Function without scope", "Global function", "Local function", "A"),
        ("What is the difference between == and ===", "== allows type coercion, === does not", "=== allows type coercion, == does not", "Both are same", "No difference", "A"),
        ("What is hoisting?", "Moving declarations to top", "Moving declarations to bottom", "Deleting declarations", "Copying declarations", "A"),
        ("What is the difference between null and undefined?", "null is assigned, undefined is default", "undefined is assigned, null is default", "Both are same", "No difference", "A"),
        ("What is a promise?", "Object representing async operation", "Object representing sync operation", "Function", "Variable", "A"),
        ("What is the difference between map() and forEach()?", "map() returns new array, forEach() does not", "forEach() returns new array, map() does not", "Both are same", "No difference", "A"),
        ("What is the purpose of async/await?", "Handle asynchronous operations", "Handle synchronous operations", "Handle errors", "Handle events", "A"),
        ("What is the difference between call, apply, and bind?", "call/apply invoke immediately, bind returns function", "bind invokes immediately, call/apply return function", "All are same", "No difference", "A"),
        ("What is the purpose of this keyword?", "Refer to current object", "Refer to parent object", "Refer to child object", "Refer to global object", "A"),
        ("What is the difference between arrow functions and regular functions?", "Arrow functions don't have own this", "Regular functions don't have own this", "Both are same", "No difference", "A"),
        ("What is the purpose of destructuring?", "Extract values from objects/arrays", "Create objects/arrays", "Delete objects/arrays", "Update objects/arrays", "A"),
        ("What is the difference between slice() and splice()?", "slice() returns new array, splice() modifies original", "splice() returns new array, slice() modifies original", "Both are same", "No difference", "A"),
        ("What is the purpose of spread operator?", "Expand iterables", "Contract iterables", "Delete iterables", "Update iterables", "A"),
        ("What is the difference between filter() and find()?", "filter() returns array, find() returns first match", "find() returns array, filter() returns first match", "Both are same", "No difference", "A"),
        
        # Hard Questions (36-50)
        ("What is the event loop?", "Mechanism that handles async operations", "Mechanism that handles sync operations", "Mechanism that handles errors", "Mechanism that handles events", "A"),
        ("What is the difference between microtask and macrotask?", "Microtask has higher priority", "Macrotask has higher priority", "Both have same priority", "No difference", "A"),
        ("What is the purpose of Proxy?", "Intercept and customize operations", "Create objects", "Delete objects", "Update objects", "A"),
        ("What is the difference between WeakMap and Map?", "WeakMap uses weak references", "Map uses weak references", "Both are same", "No difference", "A"),
        ("What is the purpose of Symbol?", "Create unique identifiers", "Create duplicate identifiers", "Create strings", "Create numbers", "A"),
        ("What is the difference between generator and async function?", "Generator uses yield, async uses await", "Async uses yield, generator uses await", "Both are same", "No difference", "A"),
        ("What is the purpose of Reflect?", "Provide methods for meta-operations", "Provide methods for operations", "Provide methods for deletions", "Provide methods for updates", "A"),
        ("What is the difference between Object.create() and new?", "Object.create() sets prototype, new calls constructor", "new sets prototype, Object.create() calls constructor", "Both are same", "No difference", "A"),
        ("What is the purpose of Set and Map?", "Set stores unique values, Map stores key-value pairs", "Map stores unique values, Set stores key-value pairs", "Both are same", "No difference", "A"),
        ("What is the difference between shallow and deep copy?", "Shallow copies references, deep copies values", "Deep copies references, shallow copies values", "Both are same", "No difference", "A"),
        ("What is the purpose of Web Workers?", "Run scripts in background thread", "Run scripts in main thread", "Run scripts in UI thread", "Run scripts in server thread", "A"),
        ("What is the difference between localStorage and sessionStorage?", "localStorage persists, sessionStorage is temporary", "sessionStorage persists, localStorage is temporary", "Both are same", "No difference", "A"),
        ("What is the purpose of Service Workers?", "Intercept network requests", "Handle network requests", "Create network requests", "Delete network requests", "A"),
        ("What is the difference between bubbling and capturing?", "Bubbling goes up, capturing goes down", "Capturing goes up, bubbling goes down", "Both are same", "No difference", "A"),
        ("What is the purpose of requestAnimationFrame?", "Optimize animations", "Create animations", "Delete animations", "Update animations", "A"),
    ]
}

# Generate questions list
all_questions = []

for category in categories:
    category_questions = questions_db[category]
    for i, (question_text, opt_a, opt_b, opt_c, opt_d, correct) in enumerate(category_questions, 1):
        # Distribute difficulties: 1-20 Easy, 21-35 Medium, 36-50 Hard
        if i <= 20:
            difficulty = "Easy"
        elif i <= 35:
            difficulty = "Medium"
        else:
            difficulty = "Hard"
        
        all_questions.append({
            "Category": category,
            "Difficulty": difficulty,
            "Type": "MCQ",
            "Question Text": question_text,
            "Option A": opt_a,
            "Option B": opt_b,
            "Option C": opt_c,
            "Option D": opt_d,
            "Correct Option": correct
        })

# Create DataFrame
df = pd.DataFrame(all_questions)

# Save to Excel
output_file = "quiz_questions_bulk.xlsx"
df.to_excel(output_file, index=False, engine='openpyxl')

print(f"Excel file '{output_file}' created successfully!")
print(f"Total questions: {len(all_questions)}")
print(f"Categories: {', '.join(categories)}")
print(f"Questions per category: 50")

