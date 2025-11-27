/**
 * Google Apps Script for Spa Management App
 * 
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Spreadsheet
 * 2. Go to Extensions → Apps Script
 * 3. Delete any existing code and paste this entire script
 * 4. Click "Deploy" → "New deployment"
 * 5. Select type: "Web app"
 * 6. Set "Execute as": "Me"
 * 7. Set "Who has access": "Anyone"
 * 8. Click "Deploy" and copy the Web App URL
 * 9. Paste the URL in your app's Admin Settings → Google Sheet Database
 */

// Sheet names - these will be created automatically if they don't exist
const SHEET_ENTRIES = 'entries';
const SHEET_SERVICES = 'services';
const SHEET_THERAPISTS = 'therapists';
const SHEET_ADMIN = 'admin';

/**
 * Handle GET requests - returns all data from sheets
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Ensure all sheets exist
    ensureSheetsExist(ss);
    
    const data = {
      entries: getSheetData(ss, SHEET_ENTRIES),
      services: getSheetData(ss, SHEET_SERVICES),
      therapists: getSheetData(ss, SHEET_THERAPISTS),
      admin: getSheetData(ss, SHEET_ADMIN)
    };
    
    return ContentService
      .createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle POST requests - syncs data to sheets
 */
function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Ensure all sheets exist
    ensureSheetsExist(ss);
    
    // Parse the incoming data
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const payload = requestData.payload;
    
    if (action === 'SYNC_ENTRIES') {
      // Sync entries
      if (Array.isArray(payload)) {
        writeSheetData(ss, SHEET_ENTRIES, payload);
      }
    } 
    else if (action === 'SYNC_METADATA') {
      // Sync services, therapists, and admin
      if (payload.services && Array.isArray(payload.services)) {
        writeSheetData(ss, SHEET_SERVICES, payload.services);
      }
      if (payload.therapists && Array.isArray(payload.therapists)) {
        writeSheetData(ss, SHEET_THERAPISTS, payload.therapists);
      }
      if (payload.admin) {
        const adminData = Array.isArray(payload.admin) ? payload.admin : [payload.admin];
        writeSheetData(ss, SHEET_ADMIN, adminData);
      }
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Ensure all required sheets exist, create them if they don't
 */
function ensureSheetsExist(ss) {
  const sheetNames = [SHEET_ENTRIES, SHEET_SERVICES, SHEET_THERAPISTS, SHEET_ADMIN];
  
  sheetNames.forEach(name => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      // Add headers based on sheet type
      addHeaders(sheet, name);
    }
  });
}

/**
 * Add appropriate headers for each sheet type
 */
function addHeaders(sheet, sheetName) {
  let headers = [];
  
  switch(sheetName) {
    case SHEET_ENTRIES:
      headers = ['id', 'date', 'service', 'therapist', 'price', 'tip', 'paymentMethod', 'notes', 'company name', 'branchName'];
      break;
    case SHEET_SERVICES:
      headers = ['id', 'name', 'defaultPrice', 'company name', 'branchName'];
      break;
    case SHEET_THERAPISTS:
      headers = ['id', 'name', 'company name', 'branchName'];
      break;
    case SHEET_ADMIN:
      headers = ['id', 'username', 'password', 'company name', 'branchName'];
      break;
  }
  
  if (headers.length > 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
}

/**
 * Get data from a sheet and convert to array of objects
 */
function getSheetData(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return []; // Only headers or empty
  
  const headers = data[0];
  const rows = data.slice(1);
  
  return rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      if (header && row[index] !== undefined && row[index] !== '') {
        obj[header] = row[index];
      }
    });
    return obj;
  }).filter(obj => Object.keys(obj).length > 0); // Filter out empty rows
}

/**
 * Write data to a sheet (replaces all existing data except headers)
 */
function writeSheetData(ss, sheetName, data) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  
  // If data is empty or not an array, clear all data except headers
  if (!Array.isArray(data) || data.length === 0) {
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clear();
    }
    return;
  }
  
  // Get existing headers
  const existingData = sheet.getDataRange().getValues();
  let headers = existingData.length > 0 ? existingData[0] : [];
  
  // If no headers, create them from the first data object
  if (headers.length === 0 || headers.every(h => !h)) {
    headers = Object.keys(data[0]);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  
  // Expand headers if new columns are found in data
  data.forEach(item => {
    Object.keys(item).forEach(key => {
      if (!headers.includes(key)) {
        headers.push(key);
      }
    });
  });
  
  // Update headers if expanded
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Clear existing data (keep headers)
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clear();
  }
  
  // Convert data objects to rows
  const rows = data.map(item => {
    return headers.map(header => {
      const value = item[header];
      return value !== undefined ? value : '';
    });
  });
  
  // Write data
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

/**
 * Test function - run this to verify the script works
 */
function testScript() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheetsExist(ss);
  Logger.log('Sheets created/verified successfully!');
  Logger.log('Entries: ' + JSON.stringify(getSheetData(ss, SHEET_ENTRIES)));
  Logger.log('Services: ' + JSON.stringify(getSheetData(ss, SHEET_SERVICES)));
  Logger.log('Therapists: ' + JSON.stringify(getSheetData(ss, SHEET_THERAPISTS)));
  Logger.log('Admin: ' + JSON.stringify(getSheetData(ss, SHEET_ADMIN)));
}

