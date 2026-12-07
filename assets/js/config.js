// Impostazioni del sito, in un posto solo.
// Le chiavi di EmailJS qui sono PUBBLICHE (fatte per stare nella pagina). La chiave privata non va mai qui.
window.SITO = {
  emailjs: {
    publicKey: '',   // EmailJS > Account > Public Key
    serviceId: '',   // EmailJS > Email Services (servizio Gmail, passo 2.4)
    templateId: ''   // EmailJS > Email Templates (modello «nuova richiesta»)
  },
  // dopo l'invio riuscito (relativo: vale sul provvisorio e sul dominio vero, piano 3.8)
  paginaGrazie: '/thankyoupage-a'
};
