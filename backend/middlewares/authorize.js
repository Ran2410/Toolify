const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({
          message:
            "Forbidden: You don't have permission to access this resource",
        });
    }

    next();
  };
};

export default authorize;