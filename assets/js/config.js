// Impostazioni del sito, in un posto solo.
// Le chiavi di EmailJS qui sono PUBBLICHE (fatte per stare nella pagina). La chiave privata non va mai qui.
window.SITO = {
  emailjs: {
    publicKey: 'Zo8nCmSs3sipb6W4c',   // EmailJS > Account > Public Key (pubblica)
    serviceId: 'service_sito',   // EmailJS > Email Services: il servizio Gmail (passo 2.4) va creato con Service ID «service_sito»
    templateId: 'template_4lcxedl'   // EmailJS > Email Templates > «Nuova richiesta dal sito»
  },
  // dopo l'invio riuscito (relativo: vale sul provvisorio e sul dominio vero, piano 3.8)
  paginaGrazie: '/thankyoupage-a'
};
