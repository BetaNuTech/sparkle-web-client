import { FunctionComponent } from 'react';
import Link from 'next/link';
import PropertyModel from '../../../common/models/property';

import styles from './styles.module.scss';

interface Props {
  property: PropertyModel;
  itemTitle: string;
}

const Breadcrumbs: FunctionComponent<Props> = ({ property, itemTitle }) => (
  <>
    <div className={styles.header__breadcrumbs}>
      <Link href={`/properties/${property.id}`} className={styles.header__link}>
        {`${property.name}`}
      </Link>
      <span>&nbsp;&nbsp;/&nbsp;&nbsp;</span>
      <Link
        href={`/properties/${property.id}/deficient-items`}
        className={styles.header__link}
      >
        Deficient Items
      </Link>
    </div>
    <div className={styles.header__title} title={itemTitle}>
      {itemTitle}
    </div>
  </>
);

export default Breadcrumbs;
