const User = require("../models/User");

// Le rôle est relu dans la base à chaque fois
module.exports = (...roles) => async (req, res, next) => {
  const compte = await User.findById(req.user.id);
  if (!compte || !roles.includes(compte.role)) {
    return res.status(403).json({ message: "Accès refusé" });
  }
  req.compte = compte;
  next();
};