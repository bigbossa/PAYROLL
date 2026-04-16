export function getThaiBahtText(amount: number): string {
  if (amount === 0) return 'ศูนย์บาทถ้วน';
  
  const numberStr = Math.abs(amount).toFixed(2);
  const [bahtStr, satangStr] = numberStr.split('.');
  
  const readNumber = (numStr: string): string => {
    const digits = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
    const positions = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];
    
    let result = '';
    const len = numStr.length;
    
    if (len > 7) {
      const millions = numStr.substring(0, len - 6);
      const rest = numStr.substring(len - 6);
      return readNumber(millions) + 'ล้าน' + readNumber(rest);
    }

    for (let i = 0; i < len; i++) {
      const digit = parseInt(numStr[i]);
      const position = len - 1 - i;
      
      if (digit === 0) {
        continue;
      }
      
      if (position === 1 && digit === 1) {
        result += 'สิบ';
      } else if (position === 1 && digit === 2) {
        result += 'ยี่สิบ';
      } else if (position === 0 && digit === 1 && len > 1 && numStr[len-2] !== '0') {
        result += 'เอ็ด';
      } else {
        result += digits[digit] + positions[position];
      }
    }
    return result;
  };

  let text = '';
  if (amount < 0) text += 'ลบ';
  
  if (parseInt(bahtStr) > 0) {
    text += readNumber(bahtStr) + 'บาท';
  }
  
  if (parseInt(satangStr) > 0) {
    text += readNumber(satangStr) + 'สตางค์';
  } else {
    text += 'ถ้วน';
  }
  
  return text;
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
