// Leitura em voz alta, usando a mesma voz escolhida no Header (localStorage 'reescreva-voz').

export function falar(texto) {
    if (!('speechSynthesis' in window)) {
        alert('Seu navegador não suporta leitura de voz.');
        return;
    }

    window.speechSynthesis.cancel();
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = 'pt-BR';

    const vozSalva = localStorage.getItem('reescreva-voz');
    if (vozSalva) {
        const voz = window.speechSynthesis.getVoices().find((v) => v.voiceURI === vozSalva);
        if (voz) fala.voice = voz;
    }

    window.speechSynthesis.speak(fala);
}
