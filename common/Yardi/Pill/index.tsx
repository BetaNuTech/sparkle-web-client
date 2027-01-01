import { FunctionComponent, PropsWithChildren } from 'react';
import styles from './styles.module.scss';

const Pill: FunctionComponent<PropsWithChildren<unknown>> = ({ children }) => (
  <div className={styles.pill}>{children}</div>
);

export default Pill;
