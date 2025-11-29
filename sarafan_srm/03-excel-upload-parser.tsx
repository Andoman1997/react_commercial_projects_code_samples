/* eslint-disable */
import ExcelJS from 'exceljs';
import React, { useState } from 'react';
import { CustomButton } from './components/CustomButton';

// component for uploading and parsing Excel files
// handles phones, names, searches for supervisors by name/phone

interface ExcelUploadBtnProps {
  onDataParsed: (data: any[]) => void;
}

export const ExcelUploadBtn = ({
  onDataParsed,
}: ExcelUploadBtnProps) => {
  const [isLoading, setIsLoading] = useState(false);

  // extract value from cell - excel can store data differently
  const extractCellValue = (cellValue: any): string => {
    if (cellValue === null || cellValue === undefined) {
      return '';
    }

    if (cellValue && typeof cellValue === 'object' && 'value' in cellValue) {
      if (
        cellValue.value &&
        typeof cellValue.value === 'object' &&
        'formula' in cellValue.value
      ) {
        return String(cellValue.result || '');
      }
      return String(cellValue.value || '');
    }

    if (cellValue && typeof cellValue === 'object' && 'formula' in cellValue) {
      return String(cellValue.result || '');
    }

    if (typeof cellValue === 'object' && cellValue.hasOwnProperty('text')) {
      return String(cellValue.text || '');
    }

    return String(cellValue);
  };

  // split full name into parts
  const splitFullName = (fullName: string) => {
    const nameParts = fullName.trim().split(/\s+/);
    const result = {
      secondName: '',
      firstName: '',
      lastName: '',
    };

    if (nameParts.length === 1 && nameParts[0] !== '') {
      result.secondName = nameParts[0];
    } else if (nameParts.length === 2) {
      result.secondName = nameParts[0];
      result.firstName = nameParts[1];
    } else if (nameParts.length >= 3) {
      result.secondName = nameParts[0];
      result.firstName = nameParts[1];
      result.lastName = nameParts[2];
    }

    return result;
  };

  // normalize phone for search - digits only, replace 8 with 7
  const normalizePhoneForComparison = (phone: string): string => {
    let digits = phone.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('8')) {
      digits = '7' + digits.slice(1);
    }
    if (digits.length === 10) {
      digits = '7' + digits;
    }
    return digits;
  };

  // format phone for backend - needs format +7XXXXXXXXXX
  // handle different input variants
  const formatPhoneToBackend = (phone: string): string => {
    if (!phone) return '';
    let digits = phone.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 11 && digits.startsWith('8')) {
      digits = '7' + digits.substring(1);
    }
    if (digits.length === 10) {
      digits = '7' + digits;
    }
    if (!digits.startsWith('7')) {
      digits = '7' + digits;
    }
    if (digits.length !== 11) {
      console.warn(`Phone number has incorrect length: ${phone} -> ${digits}`);
    }
    return `+${digits}`;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);

      const maxSizeInBytes = 50 * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        alert('File is too large. Maximum file size is 50 MB.');
        setIsLoading(false);
        return;
      }

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = new ExcelJS.Workbook();
          await workbook.xlsx.load(data as any);

          const usersWorksheet =
            workbook.getWorksheet('Users') ||
            workbook.getWorksheet(1) ||
            workbook.worksheets[0];
          const staffWorksheet = workbook.getWorksheet('Staff');

          if (!usersWorksheet) {
            alert('Could not find data sheet in Excel file.');
            setIsLoading(false);
            return;
          }

          const usersData = usersWorksheet.getSheetValues();
          const staffNameToIdMap: { [key: string]: string } = {};
          const staffPhoneToIdMap: { [key: string]: string } = {};

          // if there's a staff sheet - create name/phone -> id mapping
          if (staffWorksheet) {
            staffWorksheet.eachRow(
              { includeEmpty: false },
              (row, rowNumber) => {
                if (rowNumber === 1) return;

                const staffId = row.getCell(1).text;
                const staffName = row.getCell(2).text;
                const staffPhone = row.getCell(3).text;

                if (staffName && staffId) {
                  staffNameToIdMap[staffName.toLowerCase()] = staffId;
                }

                if (staffPhone && staffId) {
                  const normalizedPhone =
                    normalizePhoneForComparison(staffPhone);
                  if (normalizedPhone) {
                    staffPhoneToIdMap[normalizedPhone] = staffId;
                  }
                }
              }
            );
          }

          // filter valid rows (where there's at least some data)
          const validRows = [];
          if (Array.isArray(usersData)) {
            for (let i = 2; i < usersData.length; i++) {
              const row = usersData[i];
              if (Array.isArray(row) && row.length >= 2) {
                const fullName = extractCellValue(row[1]).trim();
                const phone = extractCellValue(row[2]).trim();
                const email = extractCellValue(row[3]).trim();
                const locations = extractCellValue(row[4]).trim();
                const supervisorName = extractCellValue(row[5]).trim();
                const supervisorPhone = extractCellValue(row[6]).trim();

                if (
                  fullName ||
                  phone ||
                  email ||
                  locations ||
                  supervisorName ||
                  supervisorPhone
                ) {
                  validRows.push(row);
                }
              }
            }
          }

          // parse users and find their supervisors
          const parsedUsers = validRows.map((row) => {
            const fullName = extractCellValue(row[1]).trim();
            const { secondName, firstName, lastName } = splitFullName(fullName);

            const phone = extractCellValue(row[2]).trim();
            const email = extractCellValue(row[3]).trim();
            const locations = extractCellValue(row[4]).trim();
            const supervisorName = extractCellValue(row[5]).trim();
            const supervisorPhone = extractCellValue(row[6]).trim();

            let supervisorId = '';
            const supervisorSpecified = !!(supervisorName || supervisorPhone);

            // first search by name (case-insensitive)
            if (supervisorName) {
              const normalizedName = supervisorName.toLowerCase();
              supervisorId = staffNameToIdMap[normalizedName] || '';
            }

            // if not found - search by phone
            if (!supervisorId && supervisorPhone) {
              const normalizedSupervisorPhone =
                normalizePhoneForComparison(supervisorPhone);
              supervisorId = staffPhoneToIdMap[normalizedSupervisorPhone] || '';
            }

            const locationsArray = locations
              ? locations
                  .split(',')
                  .map((location) => location.trim())
                  .filter(Boolean)
              : [];

            const formattedPhone = formatPhoneToBackend(phone);

            const user: any = {
              user_surname: secondName || '',
              user_name: firstName || '',
              user_patronymic: lastName || undefined,
              user_phone: formattedPhone || '',
              user_email: email || undefined,
              user_locations: locationsArray.length ? locationsArray : [''],
              supervisor_specified: supervisorSpecified,
            };

            if (supervisorId) {
              user.user_supervisor_id = supervisorId;
            }

            return user;
          });

          // final validation - keep only those with at least some data
          const validatedUsers: any[] = [];
          parsedUsers.forEach((user) => {
            try {
              if (
                user.user_surname ||
                user.user_name ||
                user.user_patronymic ||
                user.user_phone ||
                user.user_email
              ) {
                validatedUsers.push({ ...user });
              }
            } catch (error) {
              console.error('Error processing user:', error);
            }
          });

          onDataParsed(validatedUsers);
        } catch (error) {
          console.error('Error reading file:', error);
          alert('Error reading file. Make sure the file is not corrupted.');
        } finally {
          setIsLoading(false);
          if (event.target) {
            event.target.value = '';
          }
        }
      };

      reader.onerror = () => {
        console.error('File reading error');
        setIsLoading(false);
      };

      reader.readAsArrayBuffer(file);
    }
  };

  return (
    <label>
      <CustomButton
        variant="outlined"
        text="Upload file"
        disabled={isLoading}
        style={{ maxHeight: '28px', fontSize: '12px' }}
        startIcon="file-icon"
      />
      <input
        type="file"
        accept=".xlsx, .xls, .xlsm"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
        disabled={isLoading}
        onClick={(e) => {
          (e.target as HTMLInputElement).value = '';
        }}
      />
    </label>
  );
};
