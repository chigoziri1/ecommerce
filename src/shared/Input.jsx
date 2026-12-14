function Input({
  type,
  placeholder,
  value,
  setter,
  id,
  required = false,
  autoComplete,
  accept,
  className = "",
}) {
  if (type === "file") {
    return (
      <div>
        <input
          id={id}
          type={type}
          accept={accept}
          onChange={(e) => {
            setter(e.target.files[0]);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <input
        id={id}
        className={`w-full rounded-md outline-none p-2 ${className}`}
        type={type}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        onChange={(e) => {
          setter(e.target.value);
        }}
        value={value}
      />
    </div>
  );
}

export default Input;
