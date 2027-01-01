/* eslint-disable import/no-extraneous-dependencies */
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/storage';
import config from '../../config/firebase';
/* eslint-enable */

if (!firebase.apps.length) {
  firebase.initializeApp(config);
}

export default firebase;
