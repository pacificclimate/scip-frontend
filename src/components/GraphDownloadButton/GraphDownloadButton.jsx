// Button that allows users to download a CSV of the contents of a
// Plotly graph when clicked. Accepts objects with the same format
// as Plotly - a data object and a layout object.

import Button from 'react-bootstrap/Button';
import React from 'react';
import _ from 'lodash';
import PropTypes from 'prop-types';

function GraphDownloadButton({ data, layout, metadata }) {
  function csvRow(list, label, precision = null) {
    return (_.reduce(
      list,
      (row, col) => `${row}, ${precision ? col.toPrecision(precision) : col}`,
      `${label}`,
    ).concat('\n'));
  }

  function makeCSV() {
    // make first table, which contains metadata
    const meta = _.map(_.toPairs(metadata), (m) => `${m[0]}, ${m[1]}\n`);

    // make blank line
    const blank = '\n';

    // make second table, which contains data
    const header = csvRow(data[0].x, `${layout.title.text} (${data[0].text[0]})`);
    const series = _.map(data, (s) => csvRow(s.y, s.name, 3));
    return [meta.join(''), blank, header, series.join('')];
  }

  function fileName() {
    // convert everything that isn't a letter, number, plus, minus, or
    // underscore into underscores
    const nonFilenameCharacters = /[^a-zA-Z0-9+_-]/g;
    const filename = layout.title.text.replaceAll(nonFilenameCharacters, '_');
    return filename.concat('.csv');
  }

  const file = new Blob(makeCSV(), { type: 'text/html' });

  return (
    <Button
      download={fileName()}
      href={URL.createObjectURL(file)}
    >
      Download Data
    </Button>
  );
}

GraphDownloadButton.propTypes = {
  layout: PropTypes.any.isRequired,
  data: PropTypes.any.isRequired,
};

export default GraphDownloadButton;
