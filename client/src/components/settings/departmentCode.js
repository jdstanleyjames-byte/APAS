const normalize=name=>String(name||'').toLowerCase().replace(/[\s-]+/g,' ').trim();
const known=new Map([['mathematics','MATH'],['science','SCI'],['english','ENG'],['social science','SST'],['computer science','CS'],['physical education','PE'],['languages','LANG']]);
export const suggestDepartmentCode=name=>{const value=normalize(name).replace(/\bdepartment\b/g,'').replace(/\s+/g,' ').trim();if(known.has(value))return known.get(value);return value.split(' ').filter(Boolean).map(word=>word[0]).join('').toUpperCase().slice(0,6)};
export const shouldReplaceDepartmentCode=(previousName,currentCode)=>!currentCode||currentCode===suggestDepartmentCode(previousName);
