// src/pages/candidates/ImportCandidates.tsx
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { importCandidates } from '@/features/candidates/candidateSlice';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { 
  ArrowLeft, 
  AlertCircle,
  Upload,
  FileSpreadsheet,
  Check,
  FileText,
  Download
} from 'lucide-react';
import type { 
  ExcelCandidateRow, 
  ExcelPreviewData,
} from '@/types/import';
import toast from 'react-hot-toast';
import Meta from '@/components/shared/Meta';

const ImportCandidates = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading: importLoading } = useAppSelector((state) => state.candidates);
  
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ExcelPreviewData | null>(null);
  const [allData, setAllData] = useState<ExcelCandidateRow[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState<ExcelPreviewData['validationErrors']>([]);
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setFile(file);
      parseExcelFile(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const parseExcelFile = async (file: File) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json<ExcelCandidateRow>(worksheet);
      
      setAllData(data);
      const headers = Object.keys(data[0] || {});
      const validatedData = validateExcelData(data);
      
      setPreview({
        headers,
        rows: data.slice(0, 10), // Show first 10 rows for preview
        stats: {
          totalRows: data.length,
          validRows: validatedData.validRows.length,
          invalidRows: validatedData.errors.length,
          duplicateEmails: 0, // Not checking duplicates here
        },
        validationErrors: validatedData.errors,
      });
      
      setValidationErrors(validatedData.errors);
      
    } catch (error) {
      toast.error('Failed to parse Excel file');
      console.error('Excel parsing error:', error);
    }
  };

  const validateExcelData = (data: ExcelCandidateRow[]) => {
    const errors: ExcelPreviewData['validationErrors'] = [];
    const validRows: ExcelCandidateRow[] = [];
    
    data.forEach((row, index) => {
      const rowNumber = index + 2; // +2 for header row
      const rowErrors: string[] = [];
      
      // Check required fields
      if (!row['Email'] && !row['Email Address'] && !row['E-mail'] && !row['e-mail']) {
        rowErrors.push('Email is required');
      } else if (row['Email'] || row['Email Address'] || row['E-mail'] || row['e-mail']) {
        const email = (row['Email'] || row['Email Address'] || row['E-mail'] || row['e-mail']) as string;
        if (!isValidEmail(email)) {
          rowErrors.push('Invalid email format');
        }
      }
      
      if (!row['Name'] && !row['Full Name'] && !row['Candidate Name'] && !row['Candidate'] && !row['First Name']) {
        rowErrors.push('Name is required');
      }
      
      if (!row['Phone'] && !row['Contact'] && !row['Phone Number'] && !row['Mobile'] && !row['Cell'] && !row['Telephone']) {
        rowErrors.push('Phone is required');
      }
      
      // Validate experience
      if (row['Experience'] || row['Years of Experience'] || row['Years Experience']) {
        const exp = parseFloat(String(
          row['Experience'] || row['Years of Experience'] || row['Years Experience']
        ));
        if (isNaN(exp) || exp < 0 || exp > 50) {
          rowErrors.push('Experience must be a number between 0 and 50');
        }
      }
      
      // Validate age
      if (row['Age'] || row['Candidate Age']) {
        const age = parseInt(String(row['Age'] || row['Candidate Age']));
        if (isNaN(age) || age < 18 || age > 100) {
          rowErrors.push('Age must be between 18 and 100');
        }
      }
      
      if (rowErrors.length === 0) {
        // Validate Previous Institutes format if present
        const instituteStr = row['Previous Institutes'] || row['Institutes'] || row['Work History'];
        if (instituteStr && typeof instituteStr === 'string') {
            const entries = instituteStr.split(';');
            let isValidFormat = true;
            for (const entry of entries) {
                if (!entry.includes(',')) {
                    isValidFormat = false;
                    break;
                }
            }
            if (!isValidFormat) {
                rowErrors.push('Previous Institutes format should be: Company,Position;Company,Position');
            }
        }

        if (rowErrors.length === 0) {
            validRows.push(row);
        } else {
             errors.push({
              row: rowNumber,
              errors: rowErrors,
              rawData: row,
            });
        }
      } else {
        errors.push({
          row: rowNumber,
          errors: rowErrors,
          rawData: row,
        });
      }
    });
    
    return { validRows, errors };
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleImport = async () => {
    if (!file || !preview) {
      toast.error('Please select a file first');
      return;
    }

    if (validationErrors.length > 0) {
      toast.error('Please fix validation errors before importing');
      return;
    }

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);

    try {
      // Normalize data to ensure backend compatibility
      const normalizedData = allData.map(row => {
        const getValue = (keys: string[]) => {
            const rowKeys = Object.keys(row);
            const foundRowKey = rowKeys.find(rKey => 
                keys.some(k => k.toLowerCase() === rKey.toLowerCase())
            );
            return foundRowKey ? row[foundRowKey] : undefined;
        };

        return {
            Name: getValue(['Name', 'name', 'NAME', 'Full Name', 'Candidate Name', 'Candidate', 'First Name', 'Last Name']),
            Email: getValue(['Email', 'email', 'EMAIL', 'Email Address', 'E-mail', 'e-mail', 'Mail']),
            Phone: getValue(['Phone', 'phone', 'PHONE', 'Mobile', 'Contact', 'Phone Number', 'Cell', 'Telephone', 'Mobile Number']),
            Experience: getValue(['Experience', 'experience', 'Years of Experience', 'years', 'Years Experience', 'Total Experience', 'Work Experience']),
            Age: getValue(['Age', 'age', 'Candidate Age', 'DOB', 'Date of Birth']),
            'Previous Institutes': getValue(['Previous Institutes', 'Institutes', 'Work History', 'Companies', 'Previous Companies']),
            Skills: getValue(['Skills', 'skills', 'Technical Skills', 'Skill Set'])
        };
      });

      // Create new Excel file
      const newSheet = XLSX.utils.json_to_sheet(normalizedData);
      const newWorkbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Candidates");
      const excelBuffer = XLSX.write(newWorkbook, { bookType: 'xlsx', type: 'array' });
      const newFile = new File([excelBuffer], "candidates_import.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

      await dispatch(importCandidates(newFile)).unwrap();
      
      setUploadProgress(100);
      
      // Navigate back after short delay
      setTimeout(() => {
        navigate('/candidates');
      }, 1500);
      
    } catch (error: any) {
      console.error('Import error:', error);
      toast.error(error.message || 'Import failed. Please check the file and try again.');
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const downloadTemplate = () => {
    // Create template data
    const templateData = [
      ['Full Name', 'Email', 'Phone', 'Years of Experience', 'Age', 'Previous Institutes', 'Skills'],
      ['John Doe', 'john@example.com', '+1 (555) 123-4567', '5', '30', 'Google,Software Engineer,2 years;Microsoft,Senior Developer,3 years', 'JavaScript,React,Node.js'],
      ['Jane Smith', 'jane@example.com', '+1 (555) 987-6543', '3', '28', 'Amazon,Frontend Developer,1 year', 'TypeScript,Vue.js,CSS'],
      ['Bob Johnson', 'bob@example.com', '+1 (555) 456-7890', '7', '35', 'Apple,Lead Developer,5 years;Facebook,Senior Engineer,2 years', 'Python,Django,PostgreSQL'],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidates');
    
    // Style header row
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:G1');
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!worksheet[address]) continue;
      worksheet[address].s = {
        fill: { fgColor: { rgb: "4472C4" } },
        font: { color: { rgb: "FFFFFF" }, bold: true },
        alignment: { horizontal: "center" }
      };
    }

    // Set column widths
    worksheet['!cols'] = [
      { wch: 20 }, // Name
      { wch: 25 }, // Email
      { wch: 20 }, // Phone
      { wch: 18 }, // Experience
      { wch: 10 }, // Age
      { wch: 40 }, // Institutes
      { wch: 30 }, // Skills
    ];

    XLSX.writeFile(workbook, 'candidate-import-template.xlsx');
  };

  const renderPreviewTable = () => {
    if (!preview) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">File Preview</h3>
          <div className="flex gap-2">
            <Badge variant={preview.stats.validRows > 0 ? "default" : "destructive"}>
              {preview.stats.validRows} valid rows
            </Badge>
            {preview.stats.invalidRows > 0 && (
              <Badge variant="destructive">
                {preview.stats.invalidRows} errors
              </Badge>
            )}
          </div>
        </div>
        
        <div className="border rounded-md overflow-auto max-h-96">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {preview.headers.map((header, index) => (
                  <th
                    key={index}
                    className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {preview.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50">
                  {preview.headers.map((header, colIndex) => (
                    <td
                      key={colIndex}
                      className="px-3 py-2 text-sm text-gray-500"
                    >
                      {row[header]?.toString() || ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <p className="text-xs text-gray-500">
          Showing first 10 rows of {preview.stats.totalRows} total rows
        </p>
      </div>
    );
  };

  const renderValidationErrors = () => {
    if (validationErrors.length === 0) return null;

    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Validation Errors Found</AlertTitle>
        <AlertDescription>
          <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
            {validationErrors.slice(0, 10).map((item, index) => (
              <div key={index} className="text-sm">
                Row {item.row}: {item.errors.join(', ')}
              </div>
            ))}
            {validationErrors.length > 10 && (
              <div className="text-sm">
                ... and {validationErrors.length - 10} more rows with errors
              </div>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Meta title="Import Candidates" />
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/candidates')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Candidates
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Import Candidates</h1>
        <p className="text-gray-600">
          Upload an Excel file to import multiple candidates at once
        </p>
      </div>

      <Tabs defaultValue="upload" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">Upload File</TabsTrigger>
          <TabsTrigger value="template">Download Template</TabsTrigger>
          <TabsTrigger value="instructions">Instructions</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="h-5 w-5 mr-2" />
                Upload Excel File
              </CardTitle>
              <CardDescription>
                Supported formats: .xlsx, .xls, .csv (Max 10MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* File Upload Area */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive 
                    ? 'border-blue-500 bg-blue-50' 
                    : file 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} />
                <FileSpreadsheet className={`h-12 w-12 mx-auto mb-4 ${
                  file ? 'text-green-500' : 'text-gray-400'
                }`} />
                <p className="text-sm text-gray-600 mb-2">
                  {isDragActive
                    ? 'Drop the Excel file here...'
                    : file
                    ? `Selected: ${file.name}`
                    : 'Drag & drop your Excel file here, or click to browse'}
                </p>
                {file && (
                  <div className="text-xs text-gray-500">
                    Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                )}
                <Button type="button" variant="outline" className="mt-4">
                  Browse Files
                </Button>
              </div>

              {/* Validation Errors */}
              {renderValidationErrors()}

              {/* File Preview */}
              {preview && renderPreviewTable()}

              {/* Upload Progress */}
              {importLoading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing file...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => navigate('/candidates')}
                  disabled={importLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={!file || importLoading || validationErrors.length > 0}
                >
                  {importLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Import Candidates ({preview?.stats.validRows || 0})
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="template">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Download Template
              </CardTitle>
              <CardDescription>
                Use this template to ensure proper formatting of your Excel file
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Important Notes</AlertTitle>
                <AlertDescription>
                  <ul className="mt-2 space-y-1 text-sm">
                    <li>• The first row must contain column headers exactly as shown</li>
                    <li>• Email addresses must be unique</li>
                    <li>• Follow the format examples in the template</li>
                  </ul>
                </AlertDescription>
              </Alert>
              
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Required Columns:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <div className="w-32 font-mono text-sm bg-gray-100 p-1 rounded">Full Name</div>
                      <span className="ml-2 text-sm text-gray-600">Candidate's full name</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-32 font-mono text-sm bg-gray-100 p-1 rounded">Email</div>
                      <span className="ml-2 text-sm text-gray-600">Valid email address</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-32 font-mono text-sm bg-gray-100 p-1 rounded">Phone</div>
                      <span className="ml-2 text-sm text-gray-600">Contact number</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <div className="w-32 font-mono text-sm bg-gray-100 p-1 rounded">Years of Experience</div>
                      <span className="ml-2 text-sm text-gray-600">Number (e.g., 5)</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-32 font-mono text-sm bg-gray-100 p-1 rounded">Age</div>
                      <span className="ml-2 text-sm text-gray-600">18-100</span>
                    </div>
                  </div>
                </div>
                
                <h4 className="font-medium text-gray-900 mt-6">Optional Columns:</h4>
                <div className="space-y-2">
                  <div className="flex items-start">
                    <div className="w-40 font-mono text-sm bg-gray-100 p-1 rounded">Previous Institutes</div>
                    <div className="ml-2 text-sm text-gray-600">
                      Format: "Company,Position,Duration;Company,Position,Duration"
                      <div className="mt-1 text-xs text-gray-500">
                        Example: "Google,Software Engineer,2 years;Microsoft,Senior Developer,3 years"
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="w-40 font-mono text-sm bg-gray-100 p-1 rounded">Skills</div>
                    <div className="ml-2 text-sm text-gray-600">
                      Format: "Skill1,Skill2,Skill3"
                      <div className="mt-1 text-xs text-gray-500">
                        Example: "JavaScript,React,Node.js,TypeScript"
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <Button onClick={downloadTemplate} className="w-full" size="lg">
                <Download className="h-5 w-5 mr-2" />
                Download Excel Template (.xlsx)
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="instructions">
          <Card>
            <CardHeader>
              <CardTitle>Import Instructions & Best Practices</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">📋 Step 1: Prepare Your Data</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Use the provided template for correct formatting</li>
                    <li>• Ensure all required fields are filled</li>
                    <li>• Remove any formatting or formulas from cells</li>
                    <li>• Save your file as .xlsx for best compatibility</li>
                  </ul>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2">✅ Step 2: Data Validation</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Email addresses must be unique and valid</li>
                    <li>• Phone numbers should include country code</li>
                    <li>• Experience must be a number (decimals allowed)</li>
                    <li>• Age must be between 18 and 100</li>
                    <li>• Check for duplicate entries</li>
                  </ul>
                </div>
                
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-medium text-purple-900 mb-2">⚙️ Step 3: Import Process</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Maximum file size: 10MB</li>
                    <li>• System will preview data before import</li>
                    <li>• Existing candidates with matching emails will be updated</li>
                    <li>• New candidates will be created</li>
                    <li>• Invalid rows will be skipped with detailed error messages</li>
                  </ul>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-medium text-yellow-900 mb-2">⚠️ Common Issues & Solutions</h4>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• <strong>Blank rows:</strong> Remove empty rows from your file</li>
                    <li>• <strong>Special characters:</strong> Avoid using special characters in required fields</li>
                    <li>• <strong>Date formats:</strong> Use standard date formats (YYYY-MM-DD)</li>
                    <li>• <strong>Large files:</strong> Split into multiple files if exceeding 10MB</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ImportCandidates;