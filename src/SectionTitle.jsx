import React from 'react';
import { VaporText } from './VaporText.jsx';

export function SectionTitle({ label, title, id, description }) {
  return (
    <div className="section-heading">
      <div aria-hidden="true"><VaporText className="heading-type" text={label} /></div>
      <div className="heading-caption">
        <h2 id={id}><VaporText text={title} secondary /></h2>
        {description && <p className="section-note">{description}</p>}
      </div>
    </div>
  );
}
