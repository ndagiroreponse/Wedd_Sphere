interface SearchBarProps {
  placeholder?: string;
}

const SearchBar = ({ placeholder = "Search...", ...props }: SearchBarProps) => {
  return <input type="text" placeholder={placeholder} {...props} />;
};
export default SearchBar;
