import { Lead } from '../types';

export interface DuplicateCheck {
  isDuplicate: boolean;
  existingLead?: Lead;
  matchType: 'phone' | 'email' | 'company' | 'similar';
  confidence: number;
}

export function checkForDuplicates(newLead: Partial<Lead>, existingLeads: Lead[]): DuplicateCheck {
  // Check exact phone match
  if (newLead.phone) {
    const cleanNewPhone = newLead.phone.replace(/\D/g, '');
    const phoneMatch = existingLeads.find(lead => {
      const cleanExistingPhone = lead.phone.replace(/\D/g, '');
      return cleanExistingPhone === cleanNewPhone && cleanNewPhone.length > 9;
    });
    
    if (phoneMatch) {
      return {
        isDuplicate: true,
        existingLead: phoneMatch,
        matchType: 'phone',
        confidence: 100,
      };
    }
  }

  // Check exact email match
  if (newLead.email) {
    const cleanNewEmail = newLead.email.toLowerCase().trim();
    const emailMatch = existingLeads.find(lead => 
      lead.email.toLowerCase().trim() === cleanNewEmail
    );
    
    if (emailMatch) {
      return {
        isDuplicate: true,
        existingLead: emailMatch,
        matchType: 'email',
        confidence: 100,
      };
    }
  }

  // Check similar company name (80% match)
  if (newLead.company) {
    const cleanNewCompany = newLead.company.toLowerCase().trim();
    const companyMatch = existingLeads.find(lead => {
      const cleanExistingCompany = lead.company.toLowerCase().trim();
      const similarity = calculateSimilarity(cleanNewCompany, cleanExistingCompany);
      return similarity > 0.8;
    });
    
    if (companyMatch) {
      return {
        isDuplicate: true,
        existingLead: companyMatch,
        matchType: 'company',
        confidence: 85,
      };
    }
  }

  // Check similar name + location (potential duplicate)
  if (newLead.name && newLead.location) {
    const nameLocationMatch = existingLeads.find(lead => {
      const nameSimilar = calculateSimilarity(
        newLead.name!.toLowerCase(),
        lead.name.toLowerCase()
      ) > 0.7;
      const locationSame = lead.location?.toLowerCase() === newLead.location?.toLowerCase();
      return nameSimilar && locationSame;
    });
    
    if (nameLocationMatch) {
      return {
        isDuplicate: true,
        existingLead: nameLocationMatch,
        matchType: 'similar',
        confidence: 70,
      };
    }
  }

  return {
    isDuplicate: false,
    matchType: 'phone',
    confidence: 0,
  };
}

// Levenshtein distance for string similarity
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  const longerLength = longer.length;
  
  if (longerLength === 0) return 1.0;
  
  const distance = levenshteinDistance(longer, shorter);
  return (longerLength - distance) / longerLength;
}

function levenshteinDistance(str1: string, str2: string): number {
  const m = str1.length;
  const n = str2.length;
  const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}
