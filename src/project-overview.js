import { featureVisibility } from './feature-visibility.js';
export default {data(){return {modules:[
  {
    "no": "01",
    "title": "医保结算清单质控",
    "subtitle": "服务医保费用结算",
    "icon": "todo-list-o",
    "page": "rules",
    "background": "医保结算清单是医保定点医疗机构在开展住院、门诊慢特病、日间手术等医疗服务后，向医保部门申请费用结算时提交的数据清单，是连接医疗机构与医保部门费用结算的关键数据载体。清单涵盖患者基本信息、诊疗信息和医疗收费信息，填写规范要求数据客观、真实、及时、规范，项目完整并准确反映诊疗与费用情况。因此，需要在报送前开展完整性、编码、逻辑及费用一致性质控，及时发现并纠正填报问题，支持医院规范开展医保费用结算。",
    "problems": [
      "清单数据来自病案、收费等多个系统，取数与填报口径难统一",
      "报送前依赖人工核对，错漏和费用不一致难以及时发现",
      "清单退回后需跨科室核查补正，反复修改影响结算申报效率"
    ],
    "goal": "围绕医院向医保部门申请费用结算的业务需求，建立报送前质控、问题定位、整改与复核流程，提高结算清单的完整性、准确性和一致性。",
    "flow": [
      "配置质控规则",
      "执行清单质控",
      "定位问题整改",
      "复核与质量分析"
    ],
    "result": "形成可追踪的清单质量管理过程，识别高频问题，为数据治理和科室培训提供依据。",
    "entry": "进入清单质控",
    "entryPage": "patients",
    "roles": [
      {
        "name": "医保办工作人员",
        "degree": "主要用户",
        "work": "报送结算清单前，配置质控规则、批量检查清单，汇总问题并查看科室质量统计。"
      },
      {
        "name": "病案室／编码人员",
        "degree": "协作用户",
        "work": "核查诊断、手术操作编码及病案信息，处理编码或清单内容不一致的问题。"
      },
      {
        "name": "科室经办人员",
        "degree": "整改用户",
        "work": "根据质控问题定位错误字段，核实诊疗信息并完成整改，交由医保办复核。"
      }
    ]
  },
  {
    "no": "02",
    "title": "特例单议",
    "subtitle": "识别需要重点评估的特殊病例",
    "icon": "flag-o",
    "page": "special",
    "background": "在DRG/DIP支付管理中，住院时间较长、医疗费用较高，或涉及创新药耗、新技术、疑难危重及多学科诊疗的病例，需要从日常病例中筛出供医保办核查。本模块提供病例资料导入、候选规则配置和筛选结果查看功能。",
    "problems": [
      "人工逐例查找特殊病例耗时，容易遗漏",
      "筛选标准不统一，候选依据缺少具体数值",
      "病例是否分析完成及筛选结果不便集中查看"
    ],
    "goal": "帮助医保办按可配置条件筛选特殊病例，集中查看病例分析状态、费用倍率及候选原因，形成后续业务所需的病例线索。",
    "roles": [
      {
        "name": "医保办工作人员",
        "degree": "使用角色",
        "work": "开展特例候选筛选时，导入病例资料、设置候选规则，查看每个病例的分析状态和命中原因，核查筛选结果。"
      }
    ],
    "flow": [
      "导入病例资料",
      "配置候选筛选规则",
      "系统分析并筛选病例",
      "查看分析状态与候选原因"
    ],
    "result": "减少人工查找工作，统一候选筛选口径，为医保办核查特殊病例提供依据。",
    "entry": "进入特例候选",
    "entryPage": "special"
  },
  {
    "no": "03",
    "title": "医保自查自纠",
    "subtitle": "推动费用审核与整改闭环",
    "icon": "passed",
    "page": "auditTasks",
    "background": "医保费用管理涉及收费项目、支付范围、诊疗合理性及数据一致性等多个环节。医院需要主动组织院内检查，对发现的疑似问题进行人工核实，并跟踪整改落实情况，使检查结果能够转化为持续改进措施。",
    "problems": [
      "自查任务、审核结果和整改记录分散",
      "疑似风险与确认违规缺少清晰区分",
      "整改后缺少复核、二次评估与报告留痕"
    ],
    "goal": "统一管理自查任务、结果审核、自纠登记及整改复核，通过二次评估汇总检查结果与后续改进建议。",
    "flow": [
      "创建并执行自查",
      "人工审核结果",
      "登记自纠并复核",
      "二次评估与报告"
    ],
    "result": "形成任务、问题、整改、复核、报告相互关联的管理链条，帮助医院掌握风险分布与整改进展。",
    "entry": "进入自查任务",
    "entryPage": "auditTasks",
    "roles": [
      {
        "name": "医保办／医保管理人员",
        "degree": "主要用户",
        "work": "组织院内自查时，创建任务并选择审核范围，核实疑似风险，跟踪整改、复核和二次评估。"
      },
      {
        "name": "科室经办人员",
        "degree": "整改用户",
        "work": "收到核查问题后，确认业务事实、补充处理依据，登记自纠措施及金额并提交复核。"
      },
      {
        "name": "院内管理人员",
        "degree": "分析用户",
        "work": "查看自查分析和评估报告，了解问题分布、违规金额及整改进展，确定后续管理重点。"
      }
    ]
  }
]}},computed:{visibleModules(){return this.modules.filter(module=>module.page!=='auditTasks'||featureVisibility.selfAuditBackground)}},template:"<div class=\"project-overview\"><div class=\"overview-modules\" :style=\"{gridTemplateColumns:'repeat('+visibleModules.length+', minmax(0, 1fr))'}\"><section v-for=\"m in visibleModules\" :key=\"m.no\" class=\"overview-module\"><header><div class=\"overview-icon\"><van-icon :name=\"m.icon\"/></div><div><h2>{{m.title}}</h2><p>{{m.subtitle}}</p></div><span class=\"overview-number\">{{m.no}}</span></header><div class=\"overview-module-body\"><h3>项目背景</h3><p>{{m.background}}</p><div v-if=\"m.no==='01'\" class=\"overview-documents\"><a href=\"/documents/settlement-form.pdf\" target=\"_blank\" rel=\"noopener noreferrer\"><van-icon name=\"description\"/>医疗保障基金结算清单样式（PDF）<van-icon name=\"share-o\"/></a><a href=\"/documents/settlement-specification.pdf\" target=\"_blank\" rel=\"noopener noreferrer\"><van-icon name=\"description\"/>医疗保障基金结算清单填写规范（PDF）<van-icon name=\"share-o\"/></a></div><template v-if=\"m.roles\"><h3>使用角色与业务场景</h3><div class=\"overview-roles\"><div v-for=\"r in m.roles\" :key=\"r.name\"><div class=\"overview-role-heading\"><strong>{{r.name}}</strong><span>{{r.degree}}</span></div><p>{{r.work}}</p></div></div></template><h3>主要解决的问题</h3><ul><li v-for=\"p in m.problems\">{{p}}</li></ul><h3>建设目标</h3><p>{{m.goal}}</p><h3>业务流程</h3><ol v-if=\"m.flowDetails\" class=\"overview-special-flow\"><li v-for=\"(f,i) in m.flowDetails\" :key=\"i\"><span>{{i+1}}</span><div><small>{{f.role}}</small><strong>{{f.action}}</strong><p>{{f.detail}}</p></div></li></ol><p v-if=\"m.flowNote\" class=\"overview-flow-note\">{{m.flowNote}}</p><ol v-else><li v-for=\"(f,i) in m.flow\"><span>{{i+1}}</span>{{f}}</li></ol><h3>预期价值</h3><p>{{m.result}}</p></div></section></div></div>"};
