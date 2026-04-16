import Category from "./categorymodel.js";
import ActivityLog from "./activitylogmodel.js";
import Items from "./itemsmodel.js";
import DetailItem from "./detailitemmodel.js";
import BorrowingDetailModel from "./borrowingdetailmodel.js";
import User from "./usermodel.js";
import Borrowing from "./borrowingmodel.js";
import ReturnModel from "./returnmodel.js";
import ReturnDetailModel from "./returndetailmodel.js";
import FinesModel from "./finesmodel.js";

Category.hasMany(Items, {foreignKey: "id_category", as: "items"});
Items.belongsTo(Category, {foreignKey: "id_category", as: "category"});

Items.hasMany(DetailItem, {foreignKey: "id_item", as: "detail_items"});
DetailItem.belongsTo(Items, {foreignKey: "id_item", as: "item"});

User.hasMany(Borrowing, {foreignKey: "id_user", as: "borrowings", onDelete: "RESTRICT"});
Borrowing.belongsTo(User, {foreignKey: "id_user", as: "user"});

DetailItem.hasMany(BorrowingDetailModel, {foreignKey: "id_detail_item", as: "borrowing_details", onDelete: "RESTRICT"});
BorrowingDetailModel.belongsTo(DetailItem, {foreignKey: "id_detail_item", as: "detailItem"});

Borrowing.hasMany(BorrowingDetailModel, { foreignKey: "id_borrowing", as: "borrowing_details", onDelete: "RESTRICT" });
BorrowingDetailModel.belongsTo(Borrowing, { foreignKey: "id_borrowing", as: "borrowing" });

Borrowing.hasOne(ReturnModel, { foreignKey: "id_borrowing", as: "returned", onDelete: "RESTRICT" });
ReturnModel.belongsTo(Borrowing, { foreignKey: "id_borrowing", as: "borrowing" });

User.hasMany(ReturnModel, { foreignKey: "id_user", as: "returns", onDelete: "RESTRICT" });
ReturnModel.belongsTo(User, { foreignKey: "id_user", as: "user" });

ReturnModel.hasMany(ReturnDetailModel, { foreignKey: "id_return", as: "return_details", onDelete: "RESTRICT" });
ReturnDetailModel.belongsTo(ReturnModel, { foreignKey: "id_return", as: "returned" });

DetailItem.hasMany(ReturnDetailModel, { foreignKey: "id_detail_item", as: "return_details", onDelete: "RESTRICT" });
ReturnDetailModel.belongsTo(DetailItem, { foreignKey: "id_detail_item", as: "detailItem" });

FinesModel.belongsTo(User, { foreignKey: "id_user", as: "user" });
User.hasMany(FinesModel, { foreignKey: "id_user", as: "fines", onDelete: "RESTRICT" });

Borrowing.hasOne(FinesModel, { foreignKey: "id_borrowing", as: "fine", onDelete: "RESTRICT" });
FinesModel.belongsTo(Borrowing, { foreignKey: "id_borrowing", as: "borrowing" });

ActivityLog.belongsTo(User, { foreignKey: "id_user", as: "user" });
User.hasMany(ActivityLog, { foreignKey: "id_user", as: "activity_logs" });