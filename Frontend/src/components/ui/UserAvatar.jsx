const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const UserAvatar = ({ name, avatarUrl, size = "h-9 w-9", textSize = "text-sm" }) => {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${size} rounded-full object-cover ring-2 ring-blue-500/30`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${size} ${textSize} inline-flex items-center justify-center rounded-full
        bg-gradient-to-br from-blue-500 to-blue-700 font-semibold text-white ring-2 ring-blue-500/30`}
    >
      {getInitials(name)}
    </span>
  );
};