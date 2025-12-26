// In-memory storage (replacing localStorage)
const storage = {
  admins: [],
  quizzes: [],
  questions: [],
  categories: [],
  candidates: [],
  quizQuestions: {}
};

// Generic functions for in-memory operations
const getItem = (key, defaultValue = null) => {
  return storage[key] !== undefined ? storage[key] : defaultValue;
};

const setItem = (key, value) => {
  storage[key] = value;
  return true;
};

// Admin operations
export const getAdmins = () => {
  return getItem('admins', []);
};

export const saveAdmins = (admins) => {
  return setItem('admins', admins);
};

// Quiz operations
export const getQuizzes = () => {
  return getItem('quizzes', []);
};

export const saveQuizzes = (quizzes) => {
  return setItem('quizzes', quizzes);
};

export const addQuiz = (quiz) => {
  const quizzes = getQuizzes();
  const newQuiz = { ...quiz, id: Date.now().toString() };
  quizzes.push(newQuiz);
  saveQuizzes(quizzes);
  
  // Initialize empty question array for this quiz
  setQuizQuestions(newQuiz.id, [])
  
  return newQuiz;
};

export const updateQuiz = (id, updatedQuiz) => {
  const quizzes = getQuizzes();
  const updatedQuizzes = quizzes.map(quiz => 
    quiz.id === id ? { ...quiz, ...updatedQuiz } : quiz
  );
  saveQuizzes(updatedQuizzes);
  return updatedQuizzes.find(quiz => quiz.id === id);
};

export const deleteQuiz = (id) => {
  const quizzes = getQuizzes();
  const updatedQuizzes = quizzes.map(quiz => 
    quiz.id === id ? { ...quiz, deleted: true } : quiz
  );
  saveQuizzes(updatedQuizzes);
  
  // Note: We don't remove the quiz questions association here to allow restoration
  return updatedQuizzes.find(quiz => quiz.id === id);
};

export const restoreQuiz = (id) => {
  const quizzes = getQuizzes();
  const updatedQuizzes = quizzes.map(quiz => 
    quiz.id === id ? { ...quiz, deleted: false } : quiz
  );
  saveQuizzes(updatedQuizzes);
  return updatedQuizzes.find(quiz => quiz.id === id);
};

// Question operations
export const getQuestions = () => {
  return getItem('questions', []);
};

export const saveQuestions = (questions) => {
  return setItem('questions', questions);
};

export const addQuestion = (question) => {
  const questions = getQuestions();
  const newQuestion = { 
    ...question, 
    id: Date.now().toString(),
    type: 'MCQ' // Ensure all questions are MCQ
  };
  questions.push(newQuestion);
  saveQuestions(questions);
  return newQuestion;
};

export const updateQuestion = (id, updatedQuestion) => {
  const questions = getQuestions();
  const updatedQuestions = questions.map(question => 
    question.id === id ? { ...question, ...updatedQuestion } : question
  );
  saveQuestions(updatedQuestions);
  return updatedQuestions.find(question => question.id === id);
};

export const deleteQuestion = (id) => {
  const questions = getQuestions();
  const updatedQuestions = questions.map(question => 
    question.id === id ? { ...question, status: 'deleted' } : question
  );
  saveQuestions(updatedQuestions);
  return updatedQuestions.find(question => question.id === id);
};

export const restoreQuestion = (id) => {
  const questions = getQuestions();
  const updatedQuestions = questions.map(question => 
    question.id === id ? { ...question, status: 'active' } : question
  );
  saveQuestions(updatedQuestions);
  return updatedQuestions.find(question => question.id === id);
};

// Category operations
export const getCategories = () => {
  return getItem('categories', []);
};

export const saveCategories = (categories) => {
  return setItem('categories', categories);
};

export const addCategory = (category) => {
  const categories = getCategories();
  const newCategory = { ...category, id: Date.now().toString(), status: 'active' };
  categories.push(newCategory);
  saveCategories(categories);
  return newCategory;
};

export const updateCategory = (id, updatedCategory) => {
  const categories = getCategories();
  const updatedCategories = categories.map(category => 
    category.id === id ? { ...category, ...updatedCategory } : category
  );
  saveCategories(updatedCategories);
  return updatedCategories.find(category => category.id === id);
};

export const deleteCategory = (id) => {
  const categories = getCategories();
  const updatedCategories = categories.map(category => 
    category.id === id ? { ...category, status: 'deleted' } : category
  );
  saveCategories(updatedCategories);
  return updatedCategories.find(category => category.id === id);
};

export const restoreCategory = (id) => {
  const categories = getCategories();
  const updatedCategories = categories.map(category => 
    category.id === id ? { ...category, status: 'active' } : category
  );
  saveCategories(updatedCategories);
  return updatedCategories.find(category => category.id === id);
};

// Candidate operations
export const getCandidates = () => {
  return getItem('candidates', []);
};

export const saveCandidates = (candidates) => {
  return setItem('candidates', candidates);
};

// Quiz-Question associations
const QUIZ_QUESTIONS_KEY = 'quizQuestions'

export const getQuizQuestions = (quizId) => {
  const allQuizQuestions = getItem(QUIZ_QUESTIONS_KEY, {})
  return allQuizQuestions[quizId] || []
}

export const setQuizQuestions = (quizId, questionIds) => {
  const allQuizQuestions = getItem(QUIZ_QUESTIONS_KEY, {})
  allQuizQuestions[quizId] = questionIds
  return setItem(QUIZ_QUESTIONS_KEY, allQuizQuestions)
}

export const addQuizQuestion = (quizId, questionId) => {
  const quizQuestions = getQuizQuestions(quizId)
  if (!quizQuestions.includes(questionId)) {
    quizQuestions.push(questionId)
    setQuizQuestions(quizId, quizQuestions)
  }
}

export const removeQuizQuestion = (quizId, questionId) => {
  const quizQuestions = getQuizQuestions(quizId)
  const updatedQuestions = quizQuestions.filter(id => id !== questionId)
  setQuizQuestions(quizId, updatedQuestions)
}

// Initialize with some default data in memory
export const initializeDefaultData = () => {
  // Initialize admins if empty
  if (getAdmins().length === 0) {
    const defaultAdmins = [
      { id: '1', name: 'Alex Admin', email: 'admin@testmian.com', role: 'admin', status: 'active' },
      { id: '2', name: 'Sam Super', email: 'superadmin@testmian.com', role: 'superadmin', status: 'active' }
    ];
    saveAdmins(defaultAdmins);
  }

  // Initialize quizzes if empty
  if (getQuizzes().length === 0) {
    const defaultQuizzes = [
      { id: '1', name: 'React Fundamentals', totalQuestions: 10, deleted: false },
      { id: '2', name: 'JavaScript Basics', totalQuestions: 15, deleted: false },
      { id: '3', name: 'Data Structures', totalQuestions: 12, deleted: false }
    ];
    saveQuizzes(defaultQuizzes);
  }

  // Initialize questions if empty
  if (getQuestions().length === 0) {
    const defaultQuestions = [
      { 
        id: '1', 
        text: 'What is JSX?', 
        type: 'MCQ', 
        category: 'React', 
        difficulty: 'medium', 
        status: 'active',
        optionA: 'A JavaScript extension',
        optionB: 'A CSS framework',
        optionC: 'A database language',
        optionD: 'A server-side language',
        correctOption: 'A'
      },
      { 
        id: '2', 
        text: 'Explain Virtual DOM', 
        type: 'MCQ', 
        category: 'React', 
        difficulty: 'hard', 
        status: 'active',
        optionA: 'A virtual representation of the real DOM',
        optionB: 'A new programming language',
        optionC: 'A database management system',
        optionD: 'A CSS preprocessor',
        correctOption: 'A'
      },
      { 
        id: '3', 
        text: 'What is a closure?', 
        type: 'MCQ', 
        category: 'JavaScript', 
        difficulty: 'medium', 
        status: 'active',
        optionA: 'A function that remembers its lexical scope',
        optionB: 'A type of loop',
        optionC: 'A CSS property',
        optionD: 'A database query',
        correctOption: 'A'
      },
      { 
        id: '4', 
        text: 'Explain prototypal inheritance', 
        type: 'MCQ', 
        category: 'JavaScript', 
        difficulty: 'hard', 
        status: 'deleted',
        optionA: 'Objects inherit properties from other objects',
        optionB: 'A way to style HTML elements',
        optionC: 'A database relationship',
        optionD: 'A type of function',
        correctOption: 'A'
      }
    ];
    saveQuestions(defaultQuestions);
  }

  // Initialize categories if empty
  if (getCategories().length === 0) {
    const defaultCategories = [
      { id: '1', name: 'React', questions: 2, status: 'active' },
      { id: '2', name: 'JavaScript', questions: 2, status: 'active' },
      { id: '3', name: 'Data Structures', questions: 0, status: 'active' },
      { id: '4', name: 'Algorithms', questions: 0, status: 'active' },
      { id: '5', name: 'CSS', questions: 0, status: 'active' }
    ];
    saveCategories(defaultCategories);
  }

  // Initialize candidates if empty
  if (getCandidates().length === 0) {
    const defaultCandidates = [
      { id: '1', name: 'Carl Candidate', email: 'carl.candidate@example.com', role: 'student', status: 'active' },
      { id: '2', name: 'Dana Candidate', email: 'dana.candidate@example.com', role: 'student', status: 'pending' }
    ];
    saveCandidates(defaultCandidates);
  }
};