describe("order flow", () => {
  it("submits an order with tableNo query", () => {
    cy.visit("/s/1/menu?tableNo=6");

    // 等待页面加载
    cy.contains("加载中...").should("not.exist");

    // 点击第一个菜品的添加按钮（选择无SKU或单SKU的菜品）
    cy.get("button").contains("+").first().click({ force: true });

    // 等待购物车更新
    cy.wait(500);

    // 点击去结算
    cy.get("button").contains("去结算").click({ force: true });

    // 在订单确认弹窗中提交
    cy.contains("确认订单").should("be.visible");

    // 填写人数
    cy.get("input[placeholder=\"人数\"]").clear().type("2");

    // 提交订单并拦截请求
    cy.intercept("POST", "/api/front/orders").as("submitOrder");
    cy.get("button").contains("确认下单").click();

    // 等待订单提交成功
    cy.wait("@submitOrder").its("response.statusCode").should("eq", 201);

    // 验证下单成功消息出现
    cy.contains("下单成功", { timeout: 5000 }).should("be.visible");
  });

  it("selects SKU for products with multiple options", () => {
    cy.visit("/s/1/menu");

    // 等待页面加载
    cy.contains("加载中...").should("not.exist");

    // 点击有规格的菜品
    cy.contains("button", "选规格").first().click({ force: true });

    // SKU选择弹窗应该出现
    cy.contains("完成").should("be.visible");

    // 点击+按钮添加SKU
    cy.get("button").contains("+").first().click({ force: true });

    // 点击完成
    cy.contains("button", "完成").click();

    // 验证购物车有商品 - 去结算按钮应该可用
    cy.contains("button", "去结算").should("not.be.disabled");
  });

  it("navigates between categories", () => {
    cy.visit("/s/1/menu");

    // 等待页面加载
    cy.contains("加载中...").should("not.exist");

    // 验证分类存在
    cy.contains("button", "热销推荐").should("be.visible");
    cy.contains("button", "经典热菜").should("be.visible");

    // 点击分类
    cy.contains("button", "经典热菜").click({ force: true });
  });
});
