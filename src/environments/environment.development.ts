export const environment = {
    URL_BACKEND: 'http://127.0.0.1:8000/',
    apiUrl: 'http://localhost:8000/api',
    adminPanelUrl: 'http://localhost:5000',
    production: false,

    emailjs: {
    publicKey: 'XMWo5duRMq2QDyfur',
    serviceId: 'service_vxbzsoq',
    templateId: 'template_c4cp9nl'
  },
  google: {
    clientId: '617926044385-lrg4er3dv9cd48nb6bf3t8gl3hl2p88v.apps.googleusercontent.com',
    redirectUris: [
      'http://localhost:5000/auth/main',
      'https://www.admin.avisonline.store/auth/main'
    ],
    // Para usar solo uno, usar: redirectUri: 'http://localhost:5000/auth/main'
  }
};
