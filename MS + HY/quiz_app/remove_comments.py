import re
import os

files_to_process = [
    "quiz_app/src/main/java/com/testmian/quiz_app/controller/QuizMonitoringController.java",
    "quiz_app/src/main/java/com/testmian/quiz_app/service/QuizAttemptService.java",
    "quiz_app/src/main/java/com/testmian/quiz_app/service/QuizMonitoringService.java",
    "quiz_app/src/main/java/com/testmian/quiz_app/service/ServiceCommunicationService.java",
    "quiz_app/src/main/java/com/testmian/quiz_app/service/FileStorageService.java"
]

def remove_comments(content):
    # Remove single-line comments (//)
    content = re.sub(r'//.*?$', '', content, flags=re.MULTILINE)
    
    # Remove multi-line comments (/* ... */)
    content = re.sub(r'/\*.*?\*/', '', content, flags=re.DOTALL)
    
    # Remove JavaDoc comments (/** ... */)
    content = re.sub(r'/\*\*.*?\*/', '', content, flags=re.DOTALL)
    
    # Clean up multiple empty lines
    content = re.sub(r'\n\s*\n\s*\n', '\n\n', content)
    
    return content

for file_path in files_to_process:
    full_path = os.path.join("MS + HY", file_path)
    if os.path.exists(full_path):
        with open(full_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = remove_comments(content)
        
        with open(full_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        
        print(f"Processed: {file_path}")
    else:
        print(f"File not found: {full_path}")

