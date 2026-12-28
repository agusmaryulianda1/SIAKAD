function ActionGroup({ children, mobile = false, className = "" }) {
  return <div className={`flex items-center gap-1 ${mobile ? "flex-wrap justify-end" : "justify-center whitespace-nowrap"} ${className}`}>
    {children}
  </div>;
}

export default ActionGroup;
