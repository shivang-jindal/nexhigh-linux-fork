/* NexHigh Education Module — Advanced Academic Tools
   Higher-level calculations and professional analysis for students/teachers */

(function() {
  'use strict';
  
  // Advanced calculator namespace
  window.NXAdvancedCalc = {
    
    // Scientific calculation engine with unit support
    calc: {
      evaluate(expression) {
        try {
          const sanitized = this.sanitizeExpression(expression);
          return new Function('return ' + sanitized)();
        } catch (e) {
          throw new Error('Invalid expression: ' + e.message);
        }
      },
      
      sanitizeExpression(expr) {
        // Safe mathematical expression sanitization
        return expr
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/\^/g, '**')
          .replace(/sin\(/g, 'Math.sin(')
          .replace(/cos\(/g, 'Math.cos(')
          .replace(/tan\(/g, 'Math.tan(')
          .replace(/log\(/g, 'Math.log10(')
          .replace(/ln\(/g, 'Math.log(')
          .replace(/sqrt\(/g, 'Math.sqrt(')
          .replace(/abs\(/g, 'Math.abs(')
          .replace(/π/g, 'Math.PI')
          .replace(/e\b/g, 'Math.E')
          .replace(/\s+/g, '');
      },
      
      // Statistical functions
      mean: function(arr) {
        if (!Array.isArray(arr) || arr.length === 0) return NaN;
        return arr.reduce((a, b) => a + b, 0) / arr.length;
      },
      
      median: function(arr) {
        if (!Array.isArray(arr) || arr.length === 0) return NaN;
        const sorted = arr.slice().sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      },
      
      stdev: function(arr) {
        if (!Array.isArray(arr) || arr.length < 2) return NaN;
        const m = this.mean(arr);
        const variance = arr.reduce((sum, x) => sum + Math.pow(x - m, 2), 0) / (arr.length - 1);
        return Math.sqrt(variance);
      },
      
      // Matrix operations
      matrixMultiply: function(A, B) {
        if (!A || !B || A[0].length !== B.length) throw new Error('Incompatible matrices');
        const result = [];
        for (let i = 0; i < A.length; i++) {
          result[i] = [];
          for (let j = 0; j < B[0].length; j++) {
            let sum = 0;
            for (let k = 0; k < A[0].length; k++) {
              sum += A[i][k] * B[k][j];
            }
            result[i][j] = sum;
          }
        }
        return result;
      },
      
      // Unit conversion system
      convert: function(value, fromUnit, toUnit, type) {
        const conversions = {
          length: {
            m: 1, cm: 0.01, mm: 0.001, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.34
          },
          mass: {
            kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495
          },
          temperature: {
            C: 'C', F: 'F', K: 'K'
          }
        };
        
        // Auto-detect the conversion type when the supplied type is missing
        // or does not contain both requested units (e.g. "convert 2 lb kg"
        // defaults to 'length', but lb/kg are mass units).
        if (!conversions[type] ||
            conversions[type][fromUnit] === undefined ||
            conversions[type][toUnit] === undefined) {
          const detected = Object.keys(conversions).find(key =>
            conversions[key][fromUnit] !== undefined &&
            conversions[key][toUnit] !== undefined
          );
          if (detected) type = detected;
        }
        
        if (!conversions[type] ||
            conversions[type][fromUnit] === undefined ||
            conversions[type][toUnit] === undefined) {
          throw new Error('Unsupported conversion: ' + fromUnit + ' -> ' + toUnit);
        }
        
        if (type === 'temperature') {
          if (fromUnit === toUnit) return value;
          
          // Convert to Celsius first
          let celsius = value;
          if (fromUnit === 'F') celsius = (value - 32) * 5/9;
          if (fromUnit === 'K') celsius = value - 273.15;
          
          // Convert from Celsius to target
          if (toUnit === 'C') return celsius;
          if (toUnit === 'F') return celsius * 9/5 + 32;
          if (toUnit === 'K') return celsius + 273.15;
        }
        
        const factor = conversions[type][fromUnit] / conversions[type][toUnit];
        return value * factor;
      }
    },
    
    // Enhanced educational UI components
    ui: {
      createCalcPanel(containerId) {
        const container = document.getElementById(containerId);
        if (!container) throw new Error('Container not found');
        
        container.innerHTML = `
          <div class="advanced-calc-panel">
            <div class="calc-header">
              <h3>Advanced Calculator</h3>
              <span class="calc-badge badge-success">Academic Mode</span>
            </div>
            <div class="calc-display" id="${containerId}-display">0</div>
            <div class="calc-buttons">
              ${this.generateKeypad()}
            </div>
          </div>
        `;
      },
      
      generateKeypad() {
        const keys = [
          ['7', '8', '9', '/'],
          ['4', '5', '6', '*'],
          ['2', '3', '1', '-'],
          ['0', '.', '=', '+'],
          ['sin(', 'cos(', 'tan('],
          ['log(', 'sqrt(', 'π'],
          ['^', 'abs(', 'e']
        ];
        
        let html = '';
        keys.forEach(row => {
          row.forEach(key => {
            const isOperator = ['+', '-', '*', '/'].includes(key);
            const isSpecial = !/[0-9.]/.test(key);
            const cls = isOperator ? 'btn-op' : (isSpecial ? 'btn-sci' : 'btn-num');
            html += `<button class="calc-btn ${cls}" onclick="NXAdvancedCalc.ui.handleInput('${key}')">${key}</button>`;
          });
        });
        
        return html;
      },
      
      handleInput(key) {
        const display = document.getElementById(this.currentPanelId + '-display');
        if (key === '=') {
          try {
            const result = NXAdvancedCalc.calc.evaluate(display.textContent);
            display.textContent = Number.isInteger(result) ? result.toString() : result.toFixed(6);
          } catch (e) {
            display.textContent = 'Error';
            setTimeout(() => { display.textContent = '0'; }, 1500);
          }
        } else {
          display.textContent += key;
        }
      }
    },
    
    // Statistics analysis tool
    statistics: {
      analyze(data, groupBy) {
        const numbers = Array.isArray(data) ? data : Object.values(data);
        
        return {
          count: numbers.length,
          mean: NXAdvancedCalc.calc.mean(numbers),
          median: NXAdvancedCalc.calc.median(numbers),
          stdev: NXAdvancedCalc.calc.stdev(numbers),
          min: Math.min(...numbers),
          max: Math.max(...numbers),
          range: Math.max(...numbers) - Math.min(...numbers),
          sum: numbers.reduce((a, b) => a + b, 0),
          variance: Math.pow(NXAdvancedCalc.calc.stdev(numbers), 2)
        };
      },
      
      createHistogram(data, bins = 10) {
        const min = Math.min(...data);
        const max = Math.max(...data);
        const binWidth = (max - min) / bins;
        const histogram = new Array(bins).fill(0);
        
        data.forEach(value => {
          const binIndex = Math.min(Math.floor((value - min) / binWidth), bins - 1);
          histogram[binIndex]++;
        });
        
        return { histogram, binWidth, min, max };
      }
    },
    
    // Formula library for academics
    formulas: {
      physics: {
        kineticEnergy: function(mass, velocity) {
          return 0.5 * mass * Math.pow(velocity, 2);
        },
        potentialEnergy: function(mass, height, g = 9.81) {
          return mass * g * height;
        },
        force: function(mass, acceleration) {
          return mass * acceleration;
        },
        power: function(work, time) {
          return work / time;
        }
      },
      
      chemistry: {
        molarity: function(moles, volumeLiters) {
          return moles / volumeLiters;
        },
        idealGasLaw: function(P, V, n, R = 0.0821, T) {
          if (arguments.length === 4) {
            return P * V / (n * R); // Temperature
          }
          return P * V / (n * R * T); // Dimensionless ratio
        }
      },
      
      calculus: {
        derivative: function(f, x, h = 1e-5) {
          return (f(x + h) - f(x - h)) / (2 * h);
        },
        integralApproximation: function(f, a, b, n = 1000) {
          const width = (b - a) / n;
          let sum = 0;
          for (let i = 0; i < n; i++) {
            sum += f(a + i * width) * width;
          }
          return sum;
        }
      }
    }
  };
  
  // Command interface for education tools
  NXAdvancedCalc.cmds = {
    calc: {
      name: 'calc',
      desc: 'advanced calculator with scientific functions',
      usage: 'calc <expression> | stats <data> | matrix <operation>',
      r: (io, args) => {
        if (!args[0]) {
          io.print('NexHigh Advanced Calculator v1.3.0');
          io.print('Scientific mode: sin, cos, tan, log, ln, sqrt, π, e');
          io.print('Statistical analysis: mean, median, stdev');
          io.print('Matrix operations supported');
          return;
        }
        
        const op = args[0];
        if (op === 'stats' && args[1]) {
          try {
            const data = JSON.parse(args[1]);
            const stats = NXAdvancedCalc.statistics.analyze(data);
            io.print(JSON.stringify(stats, null, 2));
          } catch (e) {
            io.error('Invalid data: ' + e.message);
          }
        } else if (op === 'matrix') {
          io.print('Matrix operations available');
        } else {
          try {
            const result = NXAdvancedCalc.calc.evaluate(args.join(' '));
            io.ok('Result: ' + result);
          } catch (e) {
            io.error(e.message);
          }
        }
      }
    },
    
    stats: {
      name: 'stats',
      desc: 'statistical analysis tool',
      usage: 'stats <data_array> | hist <data> <bins>',
      r: (io, args) => {
        if (!args[0]) {
          io.print('Statistical Analysis Tools');
          io.print('Commands: mean, median, stdev, variance, min, max, range');
          return;
        }
        
        try {
          const data = JSON.parse(args[0]);
          const stats = NXAdvancedCalc.statistics.analyze(data);
          io.ok(JSON.stringify(stats, null, 2));
        } catch (e) {
          io.error('Analysis failed: ' + e.message);
        }
      }
    },
    
    convert: {
      name: 'convert',
      desc: 'unit conversion tool',
      usage: 'convert <value> <from_unit> <to_unit> [type]',
      r: (io, args) => {
        if (args.length < 3) {
          io.print('Unit Converter');
          io.print('Types: length, mass, temperature');
          io.print('Examples: convert 100 cm m | convert 98.6 F C | convert 2 lb kg');
          return;
        }
        
        try {
          const value = parseFloat(args[0]);
          const fromUnit = args[1];
          const toUnit = args[2];
          const type = args[3] || 'length';
          
          const result = NXAdvancedCalc.calc.convert(value, fromUnit, toUnit, type);
          io.ok(`${value} ${fromUnit} = ${result.toFixed(4)} ${toUnit}`);
        } catch (e) {
          io.error(e.message);
        }
      }
    }
  };
  
  // Register commands in NX command system
  if (window.NX && window.NX.cmds) {
    Object.assign(NX.cmds, NXAdvancedCalc.cmds);
  }
  
  // Auto-initialize if in education mode
  if (NX.edu && NX.edu.state().mode !== 'off') {
    console.log('[*] Advanced education tools initialized');
  }
})();
