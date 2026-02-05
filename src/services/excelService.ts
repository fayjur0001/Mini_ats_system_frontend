// src/services/excelService.ts
import * as XLSX from 'xlsx';
import type { ExcelCandidateRow, ImportCandidateData } from '@/types/import';

export class ExcelService {
  static async parseExcelFile(file: File): Promise<ExcelCandidateRow[]> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON with header row
      const data = XLSX.utils.sheet_to_json<ExcelCandidateRow>(worksheet);
      
      return data;
    } catch (error) {
      throw new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static validateCandidateData(row: ExcelCandidateRow, rowNumber: number): {
    isValid: boolean;
    errors: string[];
    candidateData?: ImportCandidateData;
  } {
    const errors: string[] = [];
    
    // Get values with fallbacks
    const name = (row['Full Name'] || row['Name'] || row['Candidate Name'] || '').toString().trim();
    const email = (row['Email'] || row['Email Address'] || '').toString().toLowerCase().trim();
    const phone = String(row['Phone'] || row['Contact'] || row['Phone Number'] || '').trim();
    const experience = parseFloat(String(
      row['Experience'] || 
      row['Years of Experience'] || 
      row['Years Experience'] || 
      0
    ));
    const age = parseInt(String(row['Age'] || row['Candidate Age'] || '25'));

    // Validate required fields
    if (!name) errors.push('Name is required');
    if (!email) errors.push('Email is required');
    if (!phone) errors.push('Phone is required');
    
    // Validate email format
    if (email && !this.isValidEmail(email)) {
      errors.push('Invalid email format');
    }
    
    // Validate experience
    if (isNaN(experience) || experience < 0 || experience > 50) {
      errors.push('Experience must be a number between 0 and 50');
    }
    
    // Validate age
    if (isNaN(age) || age < 18 || age > 100) {
      errors.push('Age must be between 18 and 100');
    }

    if (errors.length > 0) {
      return { isValid: false, errors };
    }

    // Parse optional fields
    const institutes = this.parseInstitutes(row['Institutes'] || row['Previous Institutes'] || row['Work History']);
    const skills = this.parseSkills(row['Skills'] || row['Technical Skills'] || row['Qualifications']);

    const candidateData: ImportCandidateData = {
      name,
      email,
      phone,
      yearsOfExperience: experience,
      age,
      institutes,
      skills,
      source: 'excel_import',
      status: 'applied',
      rowNumber,
    };

    return { isValid: true, errors: [], candidateData };
  }

  static parseInstitutes(instituteData?: string): Array<{
    name: string;
    position?: string;
    duration?: string;
    isCurrent?: boolean;
  }> {
    if (!instituteData) return [];
    
    try {
      const entries = instituteData.toString().split(';').filter(entry => entry.trim());
      
      return entries.map(entry => {
        const parts = entry.split(',').map(part => part.trim());
        return {
          name: parts[0] || 'Not Specified',
          position: parts[1] || 'Not Specified',
          duration: parts[2] || 'Not Specified',
          isCurrent: parts[3]?.toLowerCase() === 'current' || false,
        };
      });
    } catch (error) {
      console.error('Error parsing institutes:', error);
      return [];
    }
  }

  static parseSkills(skillData?: string): string[] {
    if (!skillData) return [];
    
    try {
      return skillData.toString()
        .split(/[,;|]/)
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
    } catch (error) {
      console.error('Error parsing skills:', error);
      return [];
    }
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static createImportSummary(
    totalRows: number,
    imported: number,
    updated: number,
    skipped: number,
    errors: Array<{ row: number; error: string; candidate?: string }>
  ) {
    return {
      total: totalRows,
      imported,
      updated,
      skipped,
      errors,
      successRate: totalRows > 0 ? Math.round(((imported + updated) / totalRows) * 100) : 0,
    };
  }

  static generateTemplate(): void {
    const templateData = [
      {
        'Full Name': 'John Doe',
        'Email': 'john@example.com',
        'Phone': '+1 (555) 123-4567',
        'Years of Experience': 5,
        'Age': 30,
        'Previous Institutes': 'Google,Software Engineer,2 years;Microsoft,Senior Developer,3 years',
        'Skills': 'JavaScript,React,Node.js,TypeScript',
      },
      {
        'Full Name': 'Jane Smith',
        'Email': 'jane@example.com',
        'Phone': '+1 (555) 987-6543',
        'Years of Experience': 3,
        'Age': 28,
        'Previous Institutes': 'Amazon,Frontend Developer,1 year',
        'Skills': 'Vue.js,CSS,HTML,Tailwind',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidates');
    XLSX.writeFile(workbook, 'candidate-import-template.xlsx');
  }
}