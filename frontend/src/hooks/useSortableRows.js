import { useMemo, useState } from 'react';

function normalizeValue(value) {
  if (value == null) {
    return '';
  }

  if (typeof value === 'string') {
    return value.toLowerCase();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  return value;
}

function compareValues(left, right) {
  const normalizedLeft = normalizeValue(left);
  const normalizedRight = normalizeValue(right);

  if (normalizedLeft < normalizedRight) {
    return -1;
  }

  if (normalizedLeft > normalizedRight) {
    return 1;
  }

  return 0;
}

function useSortableRows(rows = [], sorters = {}, defaultSortKey = '', defaultDirection = 'asc') {
  const [sortConfig, setSortConfig] = useState({
    key: defaultSortKey,
    direction: defaultDirection
  });

  const sortedRows = useMemo(() => {
    const list = [...rows];
    const sorter = sorters[sortConfig.key];

    if (!sorter) {
      return list;
    }

    list.sort((left, right) => {
      const comparison = compareValues(sorter(left), sorter(right));
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return list;
  }, [rows, sorters, sortConfig]);

  function handleSort(key) {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  }

  return {
    sortedRows,
    sortConfig,
    handleSort
  };
}

export default useSortableRows;
