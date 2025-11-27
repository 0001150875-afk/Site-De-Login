// home.js

function getCurrentUser(){
    try{ return JSON.parse(localStorage.getItem('currentUser') || 'null'); }
    catch(e){ return null; }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('home.js carregado');
    const user = getCurrentUser();
    if(!user){
        console.log('Usuário não autenticado. Redirecionando...');
        window.location.href = 'index.html';
        return;
    }

    // atualiza conteúdo da página com informações do usuário
    const welcomeName = document.getElementById('welcome-name');
    const welcomeEmail = document.getElementById('welcome-email');
    if(welcomeName) welcomeName.textContent = user.username || 'Usuário';
    if(welcomeEmail) welcomeEmail.textContent = user.email || '';

    // logout
    const signoutBtn = document.getElementById('signout-btn');
    if(signoutBtn){
        signoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });
    }
});