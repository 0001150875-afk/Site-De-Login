;(function(){
    'use strict';

    // Helpers
    const $ = (s, ctx=document) => ctx.querySelector(s);
    const $$ = (s, ctx=document) => Array.from(ctx.querySelectorAll(s));

    async function hashSHA256(value){
        if(window.crypto && crypto.subtle && typeof crypto.subtle.digest === 'function'){
            const enc = new TextEncoder();
            const data = enc.encode(value);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2,'0')).join('');
        }
        // fallback: simple hash for local testing only
        let h = 2166136261 >>> 0;
        for(let i=0;i<value.length;i++){ h ^= value.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
        return ('00000000' + (h >>> 0).toString(16)).slice(-8);
    }

    function getAccounts(){ try { return JSON.parse(localStorage.getItem('accounts')||'[]'); } catch(e){ return []; } }
    function saveAccounts(accounts){ localStorage.setItem('accounts', JSON.stringify(accounts)); }
    function setCurrentUser(acc){ if(!acc) localStorage.removeItem('currentUser'); else localStorage.setItem('currentUser', JSON.stringify({ username: acc.username||null, email: acc.email||null })); }
    function getCurrentUser(){ try { return JSON.parse(localStorage.getItem('currentUser')||'null'); } catch(e){ return null; } }

    // Toast / modal de erro ou sucesso (auto hide)
    function showToast(message, type='error', timeout=3500){
        // remove existing
        const existing = document.querySelector('.toast-wrap'); if(existing) existing.remove();
        const wrap = document.createElement('div'); wrap.className = 'toast-wrap';
        const toast = document.createElement('div'); toast.className = `toast toast-${type}`;
        toast.textContent = message;
        wrap.appendChild(toast); document.body.appendChild(wrap);
        // auto-hide
        setTimeout(()=>{ toast.classList.add('toast-hide'); setTimeout(()=> wrap.remove(), 300); }, timeout);
    }

    // Validation helpers
    function isValidEmail(email){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

    // Handlers
    async function handleRegister(form){
        const username = (form.querySelector('#new-username')||{}).value?.trim() || '';
        const email = ((form.querySelector('#new-email')||{}).value||'').trim().toLowerCase();
        const confirmEmail = (form.querySelector('#confirm-email')||{}).value?.trim().toLowerCase() || '';
        const password = (form.querySelector('#new-password')||{}).value || '';
        const confirmPassword = (form.querySelector('#confirm-password')||{}).value || '';

        if(!email || !password){ showToast('Preencha e-mail e senha.','error'); return; }
        if(!isValidEmail(email)){ showToast('E-mail inválido.','error'); return; }
        if(confirmEmail && email !== confirmEmail){ showToast('E-mails não coincidem.','error'); return; }
        if(confirmPassword && password !== confirmPassword){ showToast('Senhas não coincidem.','error'); return; }

        const accounts = getAccounts();
        if(accounts.find(a => a.email === email)){ showToast('Já existe conta com esse e-mail.','error'); return; }

        const passwordHash = await hashSHA256(password);
        const account = { username: username || email.split('@')[0], email, passwordHash };
        accounts.push(account); saveAccounts(accounts);
        setCurrentUser(account);
        showToast('Conta criada com sucesso! Redirecionando...','success',1200);
        setTimeout(()=> window.location.href = 'home.html', 1200);
    }

    async function handleLogin(form){
        const identifier = (form.querySelector('#username')||{}).value?.trim() || '';
        const password = (form.querySelector('#password')||{}).value || '';
        if(!identifier || !password){ showToast('Preencha os campos.','error'); return; }

        // Demo credentials
        if(identifier.toLowerCase() === 'usuario@teste.com' && password === '123456'){
            setCurrentUser({ username: 'usuario', email: 'usuario@teste.com' });
            window.location.href = 'home.html'; return;
        }

        const accounts = getAccounts();
        const account = accounts.find(a => a.email === identifier.toLowerCase() || a.username === identifier);
        if(!account){ showToast('Conta não encontrada.','error'); return; }
        const passwordHash = await hashSHA256(password);
        if(passwordHash === account.passwordHash){ setCurrentUser(account); window.location.href = 'home.html'; }
        else { showToast('Senha incorreta.','error'); }
    }

    function handleReset(form){
        const email = ((form.querySelector('#email')||{}).value||'').trim().toLowerCase();
        if(!email){ showToast('Insira seu e-mail.','error'); return; }
        if(!isValidEmail(email)){ showToast('E-mail inválido.','error'); return; }
        // simulate send
        showToast('Instruções enviadas para ' + email,'success',3000);
        setTimeout(()=> window.location.href = 'index.html', 3200);
    }

    // Init
    document.addEventListener('DOMContentLoaded', () => {
        try{
            // register
            const registerForm = document.querySelector('form[action="create-account"]');
            if(registerForm) registerForm.addEventListener('submit', e=>{ e.preventDefault(); handleRegister(registerForm); });

            // login
            const loginForm = document.querySelector('form[action="login"]');
            if(loginForm) loginForm.addEventListener('submit', e=>{ e.preventDefault(); handleLogin(loginForm); });

            // reset password
            const resetForm = document.querySelector('form[action="reset-password"]');
            if(resetForm) resetForm.addEventListener('submit', e=>{ e.preventDefault(); handleReset(resetForm); });

            console.log('Auth handlers inicializados');
        }catch(err){ console.error('Erro init handlers', err); }
    });

})();