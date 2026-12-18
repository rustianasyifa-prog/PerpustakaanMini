"use client";

import Button from "./Button";
import Input from "./Input";

export default function SearchInput({
  label = "Cari",
  value,
  onChange,
  onClear,
  placeholder,
}) {
  return (
    <div className="ui-search-input">
      <Input
        type="search"
        label={label}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {value && onClear && (
        <Button
          className="ui-search-input__clear"
          variant="secondary"
          onClick={onClear}
          aria-label="Hapus pencarian"
        >
          Hapus
        </Button>
      )}
    </div>
  );
}
