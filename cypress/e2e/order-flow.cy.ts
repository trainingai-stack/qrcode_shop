describe("order flow", () => {
  it("submits an order with tableNo query", () => {
    cy.visit("/s/1/menu?tableNo=6");

    cy.contains("示例小店", { timeout: 10000 }).should("be.visible");

    cy.contains("热菜").should("be.visible");

    cy.contains("凉菜").click();

    cy.contains("拍黄瓜").should("be.visible");

    cy.contains("拍黄瓜").parent().parent().within(() => {
      cy.contains("button", "+").click();
    });

    cy.contains("button", "备注").click();

    cy.get('input[placeholder="桌号"]').should("have.value", "6");

    cy.get(".fixed.inset-0.z-50").click("topRight");

    cy.contains("button", "提交订单").click();

    cy.contains("下单成功", { timeout: 10000 }).should("be.visible");
  });
});
