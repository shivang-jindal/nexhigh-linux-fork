// New utility tools for NexHigh Linux — real helpers, honesty-first.
// Loaded as a plain browser script (no ES module exports).
(function(){
  var root = (typeof window !== 'undefined') ? window : self;
  var NX = root.NX = (root.NX || {});

  // real-base64: encode/decode via browser btoa/atob (UTF-8 safe)
  NX.base64 = {
    encode: function(input){
      if(typeof input !== 'string') return null;
      try { return btoa(unescape(encodeURIComponent(input))); } catch(e){ return null; }
    },
    decode: function(input){
      try { return decodeURIComponent(escape(atob(input))); } catch(e){ return null; }
    }
  };

  // real-hex: convert a decimal number to hex / binary / decimal
  NX.hexConvert = function(val, from, to){
    var n = parseInt(val, 10);
    if(isNaN(n)) return null;
    if(to === 'hex') return n.toString(16);
    if(to === 'binary') return n.toString(2);
    if(to === 'decimal') return n.toString(10);
    return null;
  };

  // real-entropy: Shannon entropy of a string (real math)
  NX.entropy = function(text){
    if(!text || text.length === 0) return 0;
    var freq = {};
    for(var i = 0; i < text.length; i++){ var ch = text.charCodeAt(i); freq[ch] = (freq[ch] || 0) + 1; }
    var e = 0;
    for(var k in freq){ var p = freq[k] / text.length; if(p > 0) e -= p * Math.log2(p); }
    return e;
  };

  // real-passwordgen: generate a password with strength analysis
  NX.passwordgen = function(length, includeUpper, includeLower, includeDigits, includeSymbols){
    var lowers = 'abcdefghijklmnopqrstuvwxyz';
    var uppers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var digs = '0123456789';
    var syms = '!@#$%^&*()-_=+[]{}|;:,.<>?/' + '`~';
    var parts = [];
    if(includeLower !== false) parts.push(lowers);
    if(includeUpper) parts.push(uppers);
    if(includeDigits) parts.push(digs);
    if(includeSymbols) parts.push(syms);
    if(!parts.length) parts.push(lowers);
    var charset = parts.join('');
    var pw = '';
    for(var i = 0; i < length; i++) pw += charset[Math.floor(Math.random() * charset.length)];
    var hasLower = /[a-z]/.test(pw), hasUpper = /[A-Z]/.test(pw);
    var hasDigit = /[0-9]/.test(pw), hasSymbol = /[^A-Za-z0-9]/.test(pw);
    var strength = 'weak';
    if(length >= 12 && hasLower && hasUpper && hasDigit && hasSymbol) strength = 'strong';
    else if(length >= 8 && (hasLower || hasUpper) && (hasDigit || hasSymbol)) strength = 'medium';
    return { password: pw, strength: strength, stats: { length: length, hasLower: hasLower, hasUpper: hasUpper, hasDigit: hasDigit, hasSymbol: hasSymbol } };
  };
})();
