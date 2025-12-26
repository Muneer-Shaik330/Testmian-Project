package com.testmian.quiz_app.service;

import com.testmian.quiz_app.dto.ImportResult;
import com.testmian.quiz_app.dto.CategoryQuestionCountDTO;
import com.testmian.quiz_app.entity.*;
import com.testmian.quiz_app.repository.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final CategoryRepository categoryRepository;
    private final DifficultyRepository difficultyRepository;
    private final QuestionTypeRepository questionTypeRepository;
    private final OptionRepository optionRepository;
    private final UserRepository userRepository;

    public QuestionService(
            QuestionRepository questionRepository,
            CategoryRepository categoryRepository,
            DifficultyRepository difficultyRepository,
            QuestionTypeRepository questionTypeRepository,
            OptionRepository optionRepository,
            UserRepository userRepository
    ) {
        this.questionRepository = questionRepository;
        this.categoryRepository = categoryRepository;
        this.difficultyRepository = difficultyRepository;
        this.questionTypeRepository = questionTypeRepository;
        this.optionRepository = optionRepository;
        this.userRepository = userRepository;
    }



    public List<Question> getAllActiveQuestions() {
        return questionRepository.findAll()
                .stream()
                .filter(q -> q.getDeletedAt() == null && Boolean.TRUE.equals(q.getIsActive()))
                .toList();
    }

    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    // Paginated methods
    /**
     * Get paginated questions with optional search
     * IMPORTANT: When searchTerm is provided, it searches the ENTIRE question bank database,
     * not just the current page. The search is performed first, then pagination is applied to the results.
     * This ensures all matching questions across all pages are found.
     */
    public Map<String, Object> getPaginatedQuestions(int page, int limit, Boolean includeDeleted, String searchTerm) {
        Pageable pageable = PageRequest.of(page - 1, limit); // Page is 0-indexed in Spring
        Page<Question> questionPage;
        long total;

        // If search term is provided, use optimized search queries
        // These queries search the ENTIRE database, then paginate the results
        if (searchTerm != null && !searchTerm.trim().isEmpty()) {
            String trimmedSearch = searchTerm.trim();
            
            // Check if search term is a numeric ID (for faster ID-based lookup)
            try {
                Integer questionId = Integer.parseInt(trimmedSearch);
                java.util.Optional<Question> questionById = questionRepository.findByQuestionId(questionId);
                if (questionById.isPresent()) {
                    Question q = questionById.get();
                    // Check if it matches the includeDeleted filter
                    boolean matchesFilter = Boolean.TRUE.equals(includeDeleted) || 
                                          (q.getDeletedAt() == null && Boolean.TRUE.equals(q.getIsActive()));
                    if (matchesFilter) {
                        // Return single result as paginated response
                        List<Question> singleResult = java.util.Collections.singletonList(q);
                        Map<String, Object> response = new HashMap<>();
                        response.put("data", singleResult);
                        response.put("total", 1L);
                        response.put("page", page);
                        response.put("limit", limit);
                        response.put("totalPages", 1);
                        return response;
                    }
                }
            } catch (NumberFormatException e) {
                // Not a number, continue with text search
            }
            
            // Perform text-based search across ENTIRE question bank
            // The repository queries search ALL questions in the database, then pagination is applied
            if (Boolean.TRUE.equals(includeDeleted)) {
                questionPage = questionRepository.searchAllQuestions(trimmedSearch, pageable);
                total = questionRepository.countSearchAllQuestions(trimmedSearch);
            } else {
                questionPage = questionRepository.searchActiveQuestions(trimmedSearch, pageable);
                total = questionRepository.countSearchActiveQuestions(trimmedSearch);
            }
        } else {
            // No search term - use regular pagination
            if (Boolean.TRUE.equals(includeDeleted)) {
                questionPage = questionRepository.findAllQuestions(pageable);
                total = questionRepository.countAllQuestions();
            } else {
                questionPage = questionRepository.findAllActiveQuestions(pageable);
                total = questionRepository.countAllActiveQuestions();
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("data", questionPage.getContent());
        response.put("total", total);
        response.put("page", page);
        response.put("limit", limit);
        response.put("totalPages", questionPage.getTotalPages());

        return response;
    }

    public List<Question> getDeletedQuestions() {
        return questionRepository.findAll()
                .stream()
                .filter(q -> q.getDeletedAt() != null)
                .toList();
    }

    public Optional<Question> getQuestionById(Integer id) {
        return questionRepository.findById(id)
                .filter(q -> q.getDeletedAt() == null);
    }

    public Question createQuestion(Question question) {
        question.setCreatedAt(LocalDateTime.now());
        question.setDeletedAt(null);
        question.setIsActive(true);
        return questionRepository.save(question);
    }

    /**
     * Create question from a Map containing categoryName, difficultyKey, etc.
     * This method handles the case where the frontend sends categoryName as a string
     * instead of a full Category entity.
     */
    public Question createQuestionFromMap(Map<String, Object> requestData) {
        Question question = new Question();

        // Set question text
        if (requestData.containsKey("questionText")) {
            question.setQuestionText((String) requestData.get("questionText"));
        } else {
            throw new RuntimeException("questionText is required");
        }

        // Find or create category
        if (requestData.containsKey("categoryName")) {
            String categoryName = (String) requestData.get("categoryName");
            Category category = categoryRepository.findByCategoryName(categoryName)
                    .orElseThrow(() -> new RuntimeException("Category not found: " + categoryName));
            question.setCategory(category);
        } else {
            throw new RuntimeException("categoryName is required");
        }

        // Find difficulty
        if (requestData.containsKey("difficultyKey")) {
            String difficultyKey = ((String) requestData.get("difficultyKey")).toLowerCase();
            Difficulty difficulty = difficultyRepository.findByDifficultyKey(difficultyKey)
                    .orElseThrow(() -> new RuntimeException("Difficulty not found: " + difficultyKey));
            question.setDifficulty(difficulty);
        } else {
            throw new RuntimeException("difficultyKey is required");
        }

        // Find question type (default to MCQ if not provided)
        if (requestData.containsKey("questionTypeKey")) {
            String typeKey = ((String) requestData.get("questionTypeKey")).toLowerCase();
            QuestionType questionType = questionTypeRepository.findByTypeKey(typeKey)
                    .orElseThrow(() -> new RuntimeException("Question type not found: " + typeKey));
            question.setQuestionType(questionType);
        } else {
            // Default to MCQ
            QuestionType questionType = questionTypeRepository.findByTypeKey("mcq")
                    .orElseThrow(() -> new RuntimeException("Default question type 'mcq' not found"));
            question.setQuestionType(questionType);
        }

        question.setCreatedAt(LocalDateTime.now());
        question.setDeletedAt(null);
        question.setIsActive(true);
        Question savedQuestion = questionRepository.save(question);

        // Handle options if provided
        if (requestData.containsKey("optionA") || requestData.containsKey("optionB") || 
            requestData.containsKey("optionC") || requestData.containsKey("optionD")) {
            String optionA = (String) requestData.getOrDefault("optionA", "");
            String optionB = (String) requestData.getOrDefault("optionB", "");
            String optionC = (String) requestData.getOrDefault("optionC", "");
            String optionD = (String) requestData.getOrDefault("optionD", "");
            String correctOption = ((String) requestData.getOrDefault("correctOption", "A")).toUpperCase();

            // Create new options
            List<Option> options = List.of(
                    new Option(savedQuestion, optionA, correctOption.equals("A")),
                    new Option(savedQuestion, optionB, correctOption.equals("B")),
                    new Option(savedQuestion, optionC, correctOption.equals("C")),
                    new Option(savedQuestion, optionD, correctOption.equals("D"))
            );
            optionRepository.saveAll(options);
        }

        return savedQuestion;
    }

    public Question updateQuestion(Integer id, Question updatedQuestion) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setQuestionText(updatedQuestion.getQuestionText());
        question.setCategory(updatedQuestion.getCategory());
        question.setDifficulty(updatedQuestion.getDifficulty());
        question.setQuestionType(updatedQuestion.getQuestionType());
        question.setIsActive(updatedQuestion.getIsActive());
        question.setUpdatedAt(LocalDateTime.now());
        return questionRepository.save(question);
    }

    /**
     * Update question from a Map containing categoryName, difficultyKey, etc.
     * This method handles the case where the frontend sends categoryName as a string
     * instead of a full Category entity.
     */
    public Question updateQuestionFromMap(Integer id, Map<String, Object> requestData) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        // Update question text if provided
        if (requestData.containsKey("questionText")) {
            question.setQuestionText((String) requestData.get("questionText"));
        }

        // Update category if categoryName is provided
        if (requestData.containsKey("categoryName")) {
            String categoryName = (String) requestData.get("categoryName");
            Category category = categoryRepository.findByCategoryName(categoryName)
                    .orElseThrow(() -> new RuntimeException("Category not found: " + categoryName));
            question.setCategory(category);
        }

        // Update difficulty if difficultyKey is provided
        if (requestData.containsKey("difficultyKey")) {
            String difficultyKey = ((String) requestData.get("difficultyKey")).toLowerCase();
            Difficulty difficulty = difficultyRepository.findByDifficultyKey(difficultyKey)
                    .orElseThrow(() -> new RuntimeException("Difficulty not found: " + difficultyKey));
            question.setDifficulty(difficulty);
        }

        // Update question type if provided (default to MCQ if not provided)
        if (requestData.containsKey("questionTypeKey")) {
            String typeKey = ((String) requestData.get("questionTypeKey")).toLowerCase();
            QuestionType questionType = questionTypeRepository.findByTypeKey(typeKey)
                    .orElseThrow(() -> new RuntimeException("Question type not found: " + typeKey));
            question.setQuestionType(questionType);
        } else {
            // Default to MCQ if not provided
            QuestionType questionType = questionTypeRepository.findByTypeKey("mcq")
                    .orElseThrow(() -> new RuntimeException("Default question type 'mcq' not found"));
            question.setQuestionType(questionType);
        }

        // Update isActive if provided
        if (requestData.containsKey("isActive")) {
            question.setIsActive((Boolean) requestData.get("isActive"));
        }

        question.setUpdatedAt(LocalDateTime.now());
        Question savedQuestion = questionRepository.save(question);

        // Handle options if provided
        if (requestData.containsKey("optionA") || requestData.containsKey("optionB") || 
            requestData.containsKey("optionC") || requestData.containsKey("optionD")) {
            String optionA = (String) requestData.getOrDefault("optionA", "");
            String optionB = (String) requestData.getOrDefault("optionB", "");
            String optionC = (String) requestData.getOrDefault("optionC", "");
            String optionD = (String) requestData.getOrDefault("optionD", "");
            String correctOption = ((String) requestData.getOrDefault("correctOption", "A")).toUpperCase();

            // Get existing options
            List<Option> existingOptions = optionRepository.findByQuestion(savedQuestion)
                    .stream()
                    .filter(o -> o.getDeletedAt() == null)
                    .sorted((a, b) -> {
                        // Sort by optionId to maintain order
                        if (a.getOptionId() != null && b.getOptionId() != null) {
                            return a.getOptionId().compareTo(b.getOptionId());
                        }
                        return 0;
                    })
                    .toList();

            // Update existing options or create new ones
            String[] optionTexts = {optionA, optionB, optionC, optionD};
            String[] optionKeys = {"A", "B", "C", "D"};

            for (int i = 0; i < 4; i++) {
                if (i < existingOptions.size()) {
                    // Update existing option
                    Option existing = existingOptions.get(i);
                    existing.setOptionText(optionTexts[i]);
                    existing.setIsCorrect(optionKeys[i].equals(correctOption));
                    existing.setUpdatedAt(LocalDateTime.now());
                    optionRepository.save(existing);
                } else {
                    // Create new option
                    Option newOption = new Option(savedQuestion, optionTexts[i], optionKeys[i].equals(correctOption));
                    optionRepository.save(newOption);
                }
            }
        }

        return savedQuestion;
    }

    public void softDeleteQuestion(Integer id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setDeletedAt(LocalDateTime.now());
        question.setIsActive(false);
        questionRepository.save(question);
    }

    public Question restoreQuestion(Integer id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        if (question.getDeletedAt() != null) {
            question.setDeletedAt(null);
            question.setIsActive(true);
            questionRepository.save(question);
        }
        return question;
    }
    
    /**
     * Check if questions are deleted by their IDs
     * Returns a map of questionId -> isDeleted status (based on deletedAt)
     */
    public Map<Integer, Boolean> checkQuestionsArchivedStatus(List<Integer> questionIds) {
        Map<Integer, Boolean> statusMap = new HashMap<>();
        List<Question> questions = questionRepository.findAllById(questionIds);
        
        for (Question question : questions) {
            // A question is considered deleted if deletedAt is not null
            boolean isDeleted = question.getDeletedAt() != null;
            statusMap.put(question.getQuestionId(), isDeleted);
        }
        
        return statusMap;
    }

    public Question deactivateQuestion(Integer id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setIsActive(false);
        questionRepository.save(question);
        return question;
    }

    public Question activateQuestion(Integer id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setIsActive(true);
        questionRepository.save(question);
        return question;
    }

    public List<Question> getQuestionsByIds(List<Long> questionIds) {
        // Convert Long to Integer for repository call
        List<Integer> integerIds = questionIds.stream()
                .map(Long::intValue)
                .toList();
        
        return questionRepository.findAllById(integerIds)
                .stream()
                .filter(q -> q.getDeletedAt() == null && Boolean.TRUE.equals(q.getIsActive()))
                .toList();
    }

    /**
     * Fetch randomized questions for quiz attempt start
     * Filters by category, difficulty, is_active, not archived
     * Randomizes and limits results
     * Falls back to any category if specified category has no questions
     */
    public List<Question> getRandomizedQuestions(Integer categoryId, String difficultyKey, int limit) {
        System.out.println("QuestionService.getRandomizedQuestions() called - categoryId: " + categoryId + ", difficultyKey: " + difficultyKey + ", limit: " + limit);
        
        try {
            // First try with category filter
            System.out.println("Attempting native query with categoryId: " + categoryId);
            List<Question> questions = questionRepository.findRandomizedQuestions(categoryId, difficultyKey, limit);
            System.out.println("Native query returned " + questions.size() + " questions");
            
            // If no questions found with category filter, try without category (fallback to any category)
            if (questions.isEmpty() && categoryId != null) {
                System.out.println("No questions found with category filter, trying without category...");
                questions = questionRepository.findRandomizedQuestions(null, difficultyKey, limit);
                System.out.println("Query without category returned " + questions.size() + " questions");
            }
            
            // If still no questions, try without any filters (last resort)
            if (questions.isEmpty()) {
                System.out.println("Still no questions, trying findAll() with filters...");
                // Try to get any active questions without category/difficulty filters
                // This is a fallback if the query has issues with joins
                List<Question> allQuestions = questionRepository.findAll();
                System.out.println("Total questions in database: " + allQuestions.size());
                
                questions = allQuestions.stream()
                    .filter(q -> {
                        boolean matches = q.getDeletedAt() == null 
                              && Boolean.TRUE.equals(q.getIsActive());
                        if (!matches) {
                            System.out.println("Question " + q.getQuestionId() + " filtered out - deletedAt: " + q.getDeletedAt() + ", isActive: " + q.getIsActive());
                        }
                        return matches;
                    })
                    .limit(limit)
                    .collect(java.util.stream.Collectors.toList());
                
                System.out.println("After filtering, found " + questions.size() + " active questions");
                
                // Shuffle the results
                Collections.shuffle(questions);
            }
            
            System.out.println("Returning " + questions.size() + " questions");
            return questions;
        } catch (Exception e) {
            // Log the error and try a simpler query as fallback
            System.err.println("Error in getRandomizedQuestions: " + e.getMessage());
            e.printStackTrace();
            
            // Fallback: get any active questions
            try {
                System.out.println("Trying fallback query...");
                List<Question> questions = questionRepository.findAll()
                    .stream()
                    .filter(q -> q.getDeletedAt() == null 
                              && Boolean.TRUE.equals(q.getIsActive()))
                    .limit(limit)
                    .collect(java.util.stream.Collectors.toList());
                
                Collections.shuffle(questions);
                System.out.println("Fallback query returned " + questions.size() + " questions");
                return questions;
            } catch (Exception fallbackError) {
                System.err.println("Fallback query also failed: " + fallbackError.getMessage());
                fallbackError.printStackTrace();
                return new ArrayList<>();
            }
        }
    }

    public ImportResult importQuestionsFromExcel(MultipartFile file, Integer createdBy) {
        ImportResult result = new ImportResult();

        // Validate createdBy is not null
        if (createdBy == null) {
            result.addError("User ID is required for importing questions. Please ensure you are logged in.");
            return result;
        }

        try (InputStream inputStream = file.getInputStream();
             Workbook workbook = new XSSFWorkbook(inputStream)) {

            Sheet sheet = workbook.getSheetAt(0);
            if (sheet.getPhysicalNumberOfRows() <= 1) {
                result.addError("Excel sheet is empty or missing data rows.");
                return result;
            }

            int importedCount = 0;
            DataFormatter formatter = new DataFormatter();

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                try {
                    String categoryName = formatter.formatCellValue(row.getCell(0)).trim();
                    String difficultyKey = formatter.formatCellValue(row.getCell(1)).trim();
                    String typeKey = formatter.formatCellValue(row.getCell(2)).trim();
                    String questionText = formatter.formatCellValue(row.getCell(3)).trim();
                    String optionA = formatter.formatCellValue(row.getCell(4)).trim();
                    String optionB = formatter.formatCellValue(row.getCell(5)).trim();
                    String optionC = formatter.formatCellValue(row.getCell(6)).trim();
                    String optionD = formatter.formatCellValue(row.getCell(7)).trim();
                    String correctOption = formatter.formatCellValue(row.getCell(8)).trim().toUpperCase();

                    // Validation checks
                    if (questionText.isEmpty()) throw new Exception("Missing question text");
                    if (categoryName.isEmpty() || difficultyKey.isEmpty() || typeKey.isEmpty())
                        throw new Exception("Category/Difficulty/Type cannot be blank");
                    if (optionA.isEmpty() || optionB.isEmpty() || optionC.isEmpty() || optionD.isEmpty())
                        throw new Exception("All four options must be filled");
                    if (!List.of("A", "B", "C", "D").contains(correctOption))
                        throw new Exception("Correct option must be A, B, C, or D");
                    if (questionRepository.existsByQuestionText(questionText))
                        throw new Exception("Duplicate question found: " + questionText);

                    // Find or create category/difficulty/type
                    Category category = categoryRepository.findByCategoryName(categoryName)
                            .orElseGet(() -> {
                                Category c = new Category();
                                c.setCategoryName(categoryName);
                                c.setCreatedAt(LocalDateTime.now());
                                // Ensure createdBy is set - it should not be null at this point due to validation above
                                if (createdBy != null) {
                                    c.setCreatedBy(createdBy);
                                } else {
                                    throw new RuntimeException("User ID is required to create category");
                                }
                                Category savedCategory = categoryRepository.save(c);
                                // Flush to ensure the entity is persisted immediately
                                categoryRepository.flush();
                                return savedCategory;
                            });

                    Difficulty difficulty = difficultyRepository.findByDifficultyKey(difficultyKey.toLowerCase())
                            .orElseGet(() -> {
                                Difficulty d = new Difficulty();
                                d.setDifficultyKey(difficultyKey.toLowerCase());
                                d.setDisplayName(difficultyKey);
                                d.setCreatedAt(LocalDateTime.now());
                                return difficultyRepository.save(d);
                            });

                    QuestionType questionType = questionTypeRepository.findByTypeKey(typeKey.toLowerCase())
                            .orElseGet(() -> {
                                QuestionType qt = new QuestionType();
                                qt.setTypeKey(typeKey.toLowerCase());
                                qt.setDisplayName(typeKey);
                                qt.setCreatedAt(LocalDateTime.now());
                                return questionTypeRepository.save(qt);
                            });

                    // Save question with createdBy
                    Question question = new Question();
                    question.setCategory(category);
                    question.setDifficulty(difficulty);
                    question.setQuestionType(questionType);
                    question.setQuestionText(questionText);
                    question.setIsActive(true);
                    question.setCreatedAt(LocalDateTime.now());
                    question.setCreatedBy(createdBy);
                    Question savedQuestion = questionRepository.save(question);

                    // Save options with createdBy
                    Option optionAObj = new Option(savedQuestion, optionA, correctOption.equals("A"));
                    optionAObj.setCreatedBy(createdBy);
                    
                    Option optionBObj = new Option(savedQuestion, optionB, correctOption.equals("B"));
                    optionBObj.setCreatedBy(createdBy);
                    
                    Option optionCObj = new Option(savedQuestion, optionC, correctOption.equals("C"));
                    optionCObj.setCreatedBy(createdBy);
                    
                    Option optionDObj = new Option(savedQuestion, optionD, correctOption.equals("D"));
                    optionDObj.setCreatedBy(createdBy);
                    
                    List<Option> options = List.of(optionAObj, optionBObj, optionCObj, optionDObj);
                    optionRepository.saveAll(options);
                    importedCount++;
                    result.incrementSuccess();

                } catch (Exception e) {
                    result.addError("Row " + (i + 1) + ": " + e.getMessage());
                }
            }

            workbook.close();

            if (result.getFailedCount() == 0)
                result.addError("Import completed. All " + importedCount + " rows imported successfully.");
            else
                result.addError("Import completed with " + result.getFailedCount() + " issues.");

        } catch (Exception e) {
            result.addError("Failed to import Excel file: " + e.getMessage());
        }

        return result;
    }

    /**
     * Get question count by category for admin/superadmin access
     */
    public List<CategoryQuestionCountDTO> getQuestionsCountByCategory() {
        List<CategoryQuestionCountDTO> categoryCounts = new ArrayList<>();
        
        try {
            // Get all categories with their question counts
            List<Object[]> results = questionRepository.countQuestionsByCategory();
            
            for (Object[] result : results) {
                Integer categoryId = ((Number) result[0]).intValue();
                String categoryName = (String) result[1];
                Long count = (Long) result[2];
                
                categoryCounts.add(new CategoryQuestionCountDTO(categoryId, categoryName, count));
            }
            
            // Also include categories with zero questions
            List<Category> allCategories = categoryRepository.findAll()
                    .stream()
                    .filter(c -> c.getDeletedAt() == null)
                    .toList();
            
            // Add categories that don't have any questions
            for (Category category : allCategories) {
                if (categoryCounts.stream().noneMatch(cc -> cc.getCategoryId().equals(category.getCategoryId()))) {
                    categoryCounts.add(new CategoryQuestionCountDTO(
                            category.getCategoryId(),
                            category.getCategoryName(),
                            0L
                    ));
                }
            }
            
            // Sort by category name
            categoryCounts.sort(Comparator.comparing(CategoryQuestionCountDTO::getCategoryName));
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to get question counts by category: " + e.getMessage(), e);
        }
        
        return categoryCounts;
    }


    // Utility to safely read cell values (kept from your original version)
    private String getCellValue(Cell cell) {
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue();
            case NUMERIC -> String.valueOf((int) cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> "";
        };
    }
}
