// Source: 医疗保障基金智能审核和监控规则库框架体系(1.0版).xlsx / 规则库, columns B–D.
export const auditClassificationPairs=[
  [
    "政策类",
    "药品政策限定类"
  ],
  [
    "政策类",
    "医疗服务项目政策限定类"
  ],
  [
    "政策类",
    "医用耗材政策限定类"
  ],
  [
    "管理类",
    "信息数据监管类"
  ],
  [
    "管理类",
    "药品监管类-管理要求"
  ],
  [
    "管理类",
    "医用耗材监管类-管理要求"
  ],
  [
    "管理类",
    "行为主体监管类"
  ],
  [
    "管理类",
    "统计指标监测类"
  ],
  [
    "医疗类",
    "药品合理使用类"
  ],
  [
    "医疗类",
    "医疗服务项目合理使用类"
  ],
  [
    "医疗类",
    "医用耗材合理使用类"
  ]
];
export const auditRuleClassification={
  "SC001": {
    "categoryLevel1": "政策类",
    "categoryLevel2": "医疗服务项目政策限定类",
    "frameworkRuleCode": "GZ10000102012000",
    "frameworkRuleName": "医疗服务项目重复收费"
  },
  "SC002": {
    "categoryLevel1": "政策类",
    "categoryLevel2": "医疗服务项目政策限定类",
    "frameworkRuleCode": "GZ10000102001000",
    "frameworkRuleName": "医疗服务项目超限定单价收费"
  },
  "SC003": {
    "categoryLevel1": "政策类",
    "categoryLevel2": "医疗服务项目政策限定类",
    "frameworkRuleCode": "GZ10000102013000",
    "frameworkRuleName": "医疗服务项目分解收费"
  },
  "SC004": {
    "categoryLevel1": "政策类",
    "categoryLevel2": "药品政策限定类",
    "frameworkRuleCode": "GZ10000101008000",
    "frameworkRuleName": "药品限适应症"
  },
  "SC005": {
    "categoryLevel1": "医疗类",
    "categoryLevel2": "医用耗材合理使用类",
    "frameworkRuleCode": "GZ10000303001000",
    "frameworkRuleName": "医用耗材与医疗服务项目不符"
  },
  "SC006": {
    "categoryLevel1": "政策类",
    "categoryLevel2": "医疗服务项目政策限定类",
    "frameworkRuleCode": "GZ10000102014000",
    "frameworkRuleName": "医疗服务项目限定频次"
  }
};
