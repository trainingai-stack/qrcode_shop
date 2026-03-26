describe("smoke pages", () => {
 it("loads home page", () => {
 cy.visit("/");
 cy.contains("扫码点餐系统").should("be.visible");
 });

 it("loads admin dashboard", () => {
 cy.visit("/admin");
 cy.contains("后台首页").should("be.visible");
 });
});
