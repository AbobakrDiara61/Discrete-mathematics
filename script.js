const resultContainer = document.querySelector('.result');
// Inputs
// Cipher Inputs
const cipherInput = document.getElementById("cipher-msg");
const modulusInput = document.getElementById('cipher-modulus');
const cipherA_input = document.getElementById('cipher-a');
const cipherB_input = document.getElementById('cipher-b');
const primeOne = document.getElementById("prime-num1");
const primeTwo = document.getElementById("prime-num2");
const primeNumberInput = document.getElementById("prime-num");

const baseRem = document.querySelector("#remainder .base");
const expRem = document.querySelector("#remainder .exponent");
const modRem = document.querySelector("#remainder #mod");

const baseLastDigit = document.querySelector("#last-digit .base");
const expLastDigit = document.querySelector("#last-digit .exponent");
// buttons
const encryptBtn = document.getElementById("encrypt");
const decryptBtn = document.getElementById("decrypt");
const relativePrimeBtn = document.getElementById("relatively-prime-btn");
const primeBtn = document.getElementById("prime-btn");  

const remainderBtn = document.getElementById("mod-btn");
const lastDigitBtn = document.getElementById("digit-btn");


encryptBtn.addEventListener("click", encryption);
decryptBtn.addEventListener("click", decryption);
relativePrimeBtn.addEventListener("click", () => 
    gcd(+primeOne.value, +primeTwo.value) === 1 ? displayResult("Are Relatively Prime") : displayResult(`The Lcm is ${lcm(+primeOne.value, +primeTwo.value)} Not Relatively Prime`)
);

primeBtn.addEventListener("click", () => 
    isPrime(+primeNumberInput.value) ? displayResult("Is Prime") : displayResult("Not Prime")
);

remainderBtn.addEventListener("click", () => {
    console.log("here");
    let base = +baseRem.value, exp = +expRem.value, mod = +modRem.value;
    console.log(base, exp, mod);
    displayResult(modExp(base, exp, mod));
});
lastDigitBtn.addEventListener("click", () => {
    base = +baseLastDigit.value, exp = +expLastDigit.value;
    displayResult(modExp(base, exp, 10));
});

function isPrime(n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    
    for (let i = 5; i * i <= n; i += 6) {
        if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
}
// Function to calculate (base^exp) % mod efficiently
function modExp(base, exp, mod) {
    // Use BigInt for large numbers to avoid precision issues
    if (base > Number.MAX_SAFE_INTEGER || exp > Number.MAX_SAFE_INTEGER || mod > Number.MAX_SAFE_INTEGER) {
        let result = 1n;
        let bigBase = BigInt(base) % BigInt(mod);
        let bigExp = BigInt(exp);
        let bigMod = BigInt(mod);
        
        while (bigExp > 0n) {
            if (bigExp % 2n === 1n) {
                result = (result * bigBase) % bigMod;
            }
            bigExp = bigExp >> 1n;
            bigBase = (bigBase * bigBase) % bigMod;
        }
        return Number(result);
    } else {
        // Use regular numbers for better performance with smaller values
        let result = 1;
        base = base % mod;
        while (exp > 0) {
            if (exp % 2 === 1) {
                result = (result * base) % mod;
            }
            exp = Math.floor(exp / 2);
            base = (base * base) % mod;
        }
        return result;
    }
}
function encryption() {
    let msg = cipherInput.value;
    let a = +cipherA_input.value, b = +cipherB_input.value;
    let m = +modulusInput.value;
    console.log(msg, a, b, m);
    let res = "";
    
    if(gcd(a, m) != 1) {
        displayResult("Key 'a' must be coprime with the alphabet size");
        return;
    }
    
    for(let char of msg) {
        let index;
        let baseChar;
        
        if(char >= 'a' && char <= 'z') {
            index = char.charCodeAt(0) - 97; // a=0, z=25
            baseChar = 97;
        } else if(char >= 'A' && char <= 'Z') {
            index = char.charCodeAt(0) - 65; // A=0, Z=25
            baseChar = 65;
        } else if(char >= '0' && char <= '9') {
            index = char.charCodeAt(0) - 48 + 26; // 0=26, 1=27, ..., 9=35
            baseChar = 48 - 26; // Adjust for number mapping
        } else {
            // Skip non-alphanumeric characters or handle them as needed
            res += char;
            continue;
        }
        
        // Encrypt: y = (a * x + b) mod m
        let encryptedIndex = (a * index + b) % m;
        
        // Convert back to character
        if(encryptedIndex < 26) {
            // It's a letter
            res += String.fromCharCode(encryptedIndex + (baseChar <= 90 ? 65 : 97));
        } else {
            // It's a number (26-35)
            res += String.fromCharCode(encryptedIndex - 26 + 48);
        }
    }
    
    console.log(res);
    displayResult(res);
}

function decryption() {
    let msg = cipherInput.value;
    let a = +cipherA_input.value, b = +cipherB_input.value;
    let m = +modulusInput.value;
    console.log(msg, a, b, m);
    let res = "";
    
    if(gcd(a, m) != 1) {
        displayResult("Key 'a' must be coprime with the alphabet size");
        return;
    }
    
    // Calculate modular multiplicative inverse of a mod m
    let a_inv = modInverse(a, m);
    
    for(let char of msg) {
        let index;
        let isNumber = false;
        
        if(char >= 'a' && char <= 'z') {
            index = char.charCodeAt(0) - 97; // a=0, z=25
        } else if(char >= 'A' && char <= 'Z') {
            index = char.charCodeAt(0) - 65; // A=0, Z=25
        } else if(char >= '0' && char <= '9') {
            index = char.charCodeAt(0) - 48 + 26; // 0=26, 1=27, ..., 9=35
            isNumber = true;
        } else {
            // Skip non-alphanumeric characters
            res += char;
            continue;
        }
        
        // Decrypt: x = a_inv * (y - b) mod m
        let decryptedIndex = (a_inv * (index - b + m)) % m;
        
        // Ensure positive result
        if(decryptedIndex < 0) {
            decryptedIndex += m;
        }
        
        // Convert back to original character
        if(decryptedIndex < 26) {
            // It was originally a letter
            if(isNumber) {
                // The encrypted character was a number, but decrypted to letter
                res += String.fromCharCode(decryptedIndex + (char >= 'a' ? 97 : 65));
            } else {
                res += String.fromCharCode(decryptedIndex + (char >= 'a' ? 97 : 65));
            }
        } else {
            // It was originally a number (26-35)
            res += String.fromCharCode(decryptedIndex - 26 + 48);
        }
    }
    
    console.log(res);
    displayResult(res);
}

// Helper function to find modular multiplicative inverse
function modInverse(a, m) {
    a = ((a % m) + m) % m; // Ensure a is positive
    for(let x = 1; x < m; x++) {
        if((a * x) % m === 1) {
            return x;
        }
    }
    return 1; // Shouldn't reach here if gcd(a, m) == 1
}

function gcd(a, b) {
    while (b != 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}
function lcm(a, b) {
    return (a / gcd(a, b)) * b;
}
function displayResult(msg) {
    resultContainer.innerText = msg;
    resultContainer.classList.add("animate");
    setTimeout(() => resultContainer.classList.remove("animate"), 510);
}