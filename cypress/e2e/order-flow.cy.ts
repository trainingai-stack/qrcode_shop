describe("order flow", () => {
 it("submits an order with tableNo query", () => {
 cy.visit("/s/1/menu?tableNo=6");

 cy.get('input[placeholder="桌号"]').should("have.value", "6");

 cy.contains("button", "+").first().click();
 cy.contains("button", "提交订单").click();

 cy.contains("下单成功").should("be.visible");
 });
});
