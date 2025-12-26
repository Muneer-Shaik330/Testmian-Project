import React, { useState, useRef, useEffect } from 'react'
import { toast } from 'react-toastify'
import Button from '../../common/Button.jsx'
import { importQuestionsFromExcel } from '../../../api/questionService.js'

export default function ExcelImport({ onImportComplete }) {
  const [isImporting, setIsImporting] = useState(false)
  const [importStatus, setImportStatus] = useState('')
  const [showInstructions, setShowInstructions] = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [showErrorModal, setShowErrorModal] = useState(false)
  const fileInputRef = useRef(null)
  
  const handleButtonClick = () => {
    fileInputRef.current.click()
  }
  

  
  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    // Validate file type
    const validExtensions = ['.xlsx', '.xls']
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
    if (!validExtensions.includes(fileExtension)) {
      setImportStatus('Please upload a valid Excel file (.xlsx or .xls)')
      setIsImporting(false)
      return
    }
    
    setIsImporting(true)
    setImportStatus('Uploading and processing file...')
    setShowInstructions(true)
    setImportResult(null)
    
    try {
      const result = await importQuestionsFromExcel(file)
      setImportResult(result)
      
      if (result.successCount > 0) {
        const successMessage = `Successfully imported ${result.successCount} question(s).`
        setImportStatus(successMessage)
        
        // Show success toast notification
        if (result.failedCount > 0) {
          toast.warning(`${successMessage} ${result.failedCount} question(s) failed.`, {
            autoClose: 5000
          })
          setImportStatus(prev => prev + ` ${result.failedCount} question(s) failed.`)
        } else {
          toast.success(successMessage, {
            autoClose: 3000
          })
        }
      } else {
        const errorMessage = 'No questions were imported. Please check the file format and errors.'
        setImportStatus(errorMessage)
        toast.error(errorMessage, {
          autoClose: 5000
        })
      }
      
      // Refresh the questions list
      if (onImportComplete) {
        onImportComplete()
      }
      
    } catch (error) {
      
      console.error('Error importing Excel file:', error)
      const errorMessage = `Error importing file: ${error.message || 'Please check the file format.'}`
      setImportStatus(errorMessage)
      toast.error(errorMessage, {
        autoClose: 5000
      })
      setShowErrorModal(true)
    } finally {
      setIsImporting(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }
  
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileUpload}
          disabled={isImporting}
          className="hidden"
          id="excel-upload"
          ref={fileInputRef}
        />
        <Button 
          variant="outline" 
          disabled={isImporting}
          onClick={handleButtonClick}
        >
          {isImporting ? 'Importing...' : 'Import from Excel'}
        </Button>
        {importStatus && (
          <span className={`text-sm ${importResult?.successCount > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {importStatus}
          </span>
        )}
      </div>
      {showInstructions && (
        <div className="mt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Upload an Excel file with columns: <strong>Category, Difficulty, Type, Question Text, Option A, Option B, Option C, Option D, Correct Option</strong>
          </p>
        </div>
      )}
      
      {/* Error Modal - Persistent until user closes */}
      {(showErrorModal || (importResult && importResult.errors && importResult.errors.length > 0)) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowErrorModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">Import Errors</h3>
              <button
                onClick={() => {
                  setShowErrorModal(false)
                  setImportResult(null)
                }}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                
              </button>
            </div>
            {importStatus && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded">
                <p className="text-red-700 dark:text-red-300">{importStatus}</p>
              </div>
            )}
            {importResult && importResult.errors && importResult.errors.length > 0 && (
              <div className="mb-4">
                <p className="font-semibold text-red-700 dark:text-red-400 mb-2">
                  {importResult.errors.length} error(s) found:
                </p>
                <div className="max-h-96 overflow-y-auto">
                  <ul className="list-disc list-inside text-red-600 dark:text-red-300 space-y-1">
                    {importResult.errors.map((error, index) => (
                      <li key={index} className="text-sm">{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            <div className="flex justify-end mt-4">
              <button

              
                onClick={() => {
                  setShowErrorModal(false)
                  setImportResult(null)
                }}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}