import { Fragment } from 'react';
import { NAP } from '../../lib/nap';

/** The business address from the NAP source, one line per row (optionally led by the business name). */
export default function NapAddressLines({ withName = false }: { withName?: boolean }) {
  const lines = withName ? [NAP.name, ...NAP.addressLines] : NAP.addressLines;
  return (
    <>
      {lines.map((l, i) => (
        <Fragment key={l}>
          {i ? <br /> : null}
          {withName && i === 0 ? <strong>{l}</strong> : l}
        </Fragment>
      ))}
    </>
  );
}
