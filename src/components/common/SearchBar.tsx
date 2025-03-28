interface SearchBarProps {
  placeholder?: string;
}

export default function SearchBar({
  placeholder = "Search...",
  ...props
}: SearchBarProps) {
  return <input type="text" placeholder={placeholder} {...props} />;
}
