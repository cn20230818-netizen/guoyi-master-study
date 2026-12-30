import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Platform,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { masters, moduleMeta, commonRedflags, orderedMasterIds } from './src/data/catalog';
import { literatureWatch } from './src/data/literature-watch.generated';
import {
  computeResult,
  createAnswers,
  getAvailableModules,
  toggleMultiValue,
  validateStep,
} from './src/lib/engine';

import { Frontispiece, Lineages, Navigation } from './src/ui/Pavilion';
import { Frost, glass, Icon, serif } from './src/ui/art';
import { Backdrop, ChapterHeader, Kicker, MuralHeader } from './src/ui/Mural';
import { PaintingProvider } from './src/ui/Gallery';
import { sceneFor } from './src/ui/scenes';
import { BackToTop, ChapterRule, Colophon } from './src/ui/Ornaments';
import { Shelf } from './src/ui/Library';
import { sourceKind } from './src/lib/library';

const fontStacks = {
  serif,
  sans:
    Platform.OS === 'web'
      ? 'PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif'
      : undefined,
};

const siteLinks = {
  website: 'https://www.guoyinaobing.cn',
  privacy: 'https://www.guoyinaobing.cn/privacy-policy.html',
  support: 'https://www.guoyinaobing.cn/support.html',
  github: 'https://github.com/cn20230818-netizen/guoyi-master-study',
};

const copyrightNotice =
  '版权说明：本站内容由项目维护者基于公开可核验资料整理。原始论文、期刊页面、机构资料、公开转载医案及其题名、摘要、图片等相关权利归原作者、原期刊、原机构或原发布平台所有。未经许可，禁止对本站页面内容、整理结构、图文材料进行转载、镜像、摘编或商业性使用；如有版权异议、资料更正、下架请求或商务合作，请联系 cn20230818@gmail.com。';

const studySteps = [
  {
    key: 'redflags',
    nav: '先辨缓急',
    title: '先辨缓急',
    subtitle: '若出现急性偏瘫、意识障碍、爆炸样头痛、持续抽搐、高热抽搐、胸痛呼吸困难等情况，应先急诊评估。',
  },
  {
    key: 'module',
    nav: '次辨病门',
    title: '次辨病门',
    subtitle: '请先决定当前更接近哪一类脑病入口。不同病门，决定后续病机解释与学派偏向。',
  },
  {
    key: 'phase',
    nav: '再定病势',
    title: '再定病势',
    subtitle:
      '同一病门，不同阶段，其治法轻重与病机主轴并不相同。请先判断当前更接近发作期、恢复期、反复期还是久病期。',
  },
  {
    key: 'signs',
    nav: '取其主症',
    title: '取其主症',
    subtitle: '不要把所有表现都选满。请只保留最能决定病机方向的 1 到 4 个关键线索。',
  },
  {
    key: 'constitutions',
    nav: '定其证素',
    title: '定其证素',
    subtitle: '这里选择的不是表面症状，而是底层证素。脑病最难之处，往往就在于本虚与标实同时存在。',
  },
];

const researchCards = [
  {
    title: '资料来源',
    body: ['官方机构页', '官方转载医案', '期刊官网摘要页', '论文题录与目录线索'],
  },
  {
    title: '整理原则',
    body: ['只提炼反复出现的病机主轴', '不把孤例当作通则', '原案只用于文献研读展示'],
  },
  {
    title: '资料边界',
    body: ['不宣称已完整通读知网全部全文', '不替代临床问诊', '不自动输出现实个体处方'],
  },
  {
    title: '本站定位',
    body: ['学术传承', '教学演练', '研究浏览'],
  },
];

const homeGuideCards = [
  {
    step: '第一步',
    title: '先定所宗之学脉',
    text: '先看哪位大师与你希望理解的脑病路径最相近。',
  },
  {
    step: '第二步',
    title: '次辨病门与病势',
    text: '从中风、痫证、颤证、痴呆、失眠、眩晕等入口进入，再区分急缓阶段。',
  },
  {
    step: '第三步',
    title: '再取主症与证素',
    text: '不堆症状，只抓真正决定病机方向的线索。',
  },
  {
    step: '第四步',
    title: '终观病机与方义',
    text: '结果呈现的是学术路径、治法骨架与公开原案脉络，而不是面向真实患者的处方输出。',
  },
];

const watchMasterNames = {
  zhang: '张学文',
  liu: '刘祖贻',
  tu: '凃晋文',
};

const accents = { zhang: '#ffc3a2', liu: '#b7f6eb', tu: '#ffda98' };

function normalizePath(path) {
  if (!path) {
    return '/';
  }

  const clean = path.split('?')[0].split('#')[0];
  if (clean === '/') {
    return '/';
  }

  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
}

const web = Platform.OS === 'web' && typeof window !== 'undefined';
const base =
  web && /^\/guoyi-master-study(?:\/|$)/.test(window.location.pathname) ? '/guoyi-master-study' : '';
const getInitialPath = () => (web ? normalizePath(window.location.pathname.slice(base.length)) : '/');

function useSiteRouter() {
  const [path, setPath] = useState(getInitialPath);
  const scroll = useRef(null);
  const top = () => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (web) window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (!web) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const back = () => {
      setPath(getInitialPath());
      top();
    };
    window.addEventListener('popstate', back);
    window.addEventListener('pageshow', back);
    return () => {
      window.removeEventListener('popstate', back);
      window.removeEventListener('pageshow', back);
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    if (web) {
      const titles = {
        '/masters': '三家学脉',
        '/study': '研习入口',
        '/method': '研究方法',
        '/library': '文献阁',
      };
      const title =
        titles[path] ||
        masters[getMasterIdFromPath(path)]?.name ||
        (path === '/' ? '脑病学脉研习' : '未找到页面');
      document.title = title + '｜国医大师脑病学术传承馆';
    }
    top();
    const frame = requestAnimationFrame(top);
    return () => cancelAnimationFrame(frame);
  }, [path]);

  const navigate = (target) => {
    if (web && target !== path) window.history.pushState({}, '', base + target);
    setPath(target);
    top();
  };
  return { path, navigate, scroll, top };
}

function getMasterIdFromPath(path) {
  const match = path.match(/^\/masters\/([^/]+)$/);
  if (!match) {
    return null;
  }

  return orderedMasterIds.includes(match[1]) ? match[1] : null;
}

function masterAnswerState(masterId) {
  const master = masters[masterId];
  const firstModule = getAvailableModules(master)[0] || null;
  return createAnswers(firstModule);
}

function buildResultCopy(master, best, selectedModule, answers) {
  const phaseLabel = selectedModule?.phases.find((item) => item.id === answers.phase)?.label || '未标定';
  const matchedSigns = best.signs.filter((item) => answers.signs.includes(item));
  const matchedConstitutions = best.constitutions.filter((item) => answers.constitutions.includes(item));
  const symptomText = matchedSigns.length ? matchedSigns.join('、') : '当前主症资料仍偏少';
  const constitutionText = matchedConstitutions.length
    ? matchedConstitutions.join('、')
    : '当前证素资料仍待补充';

  return {
    phaseLabel,
    matchedSigns,
    matchedConstitutions,
    heading: `更接近 ${master.name} 的 ${best.label}`,
    subheading: '你的输入在病门、病势与病机主轴上，更符合这一学术路径。',
    reasoning: [
      {
        title: '病种判断',
        text: `你所选择的病门为“${selectedModule?.label || '未标定病门'}”，决定了当前首先进入这一类脑病路径。`,
      },
      {
        title: '病期判断',
        text: `你所标记的阶段为“${phaseLabel}”，使辨证重点偏向当前这一病程层次。`,
      },
      {
        title: '主症判断',
        text: `你所选择的主症与伴随线索为“${symptomText}”，提示了该路径中更高频出现的病机线索。`,
      },
      {
        title: '证素判断',
        text: `你所勾选的证素为“${constitutionText}”，显示本虚与标实的重心更接近这一家学脉。`,
      },
    ],
    completeness:
      answers.constitutions.length < 2 || answers.signs.length < 2
        ? '当前未输入舌脉、寒热、诱因、睡眠与二便等信息，本结果为学习性粗分层。'
        : '当前已具备基本辨机线索，但仍建议结合舌脉、寒热、诱因与二便资料继续细分。',
  };
}

function buildFormulaMeaning(master, best, copy) {
  const constitutions = copy.matchedConstitutions.length
    ? copy.matchedConstitutions.join('、')
    : '本虚与标实并见';
  const signs = copy.matchedSigns.length ? copy.matchedSigns.join('、') : '当前病门的高频线索';
  return `此路以“${best.therapeutic}”为主轴，用来回应 ${constitutions} 与 ${signs} 所指向的病机组合，重点不在套用成方，而在把病机、治法与方义对应起来。`;
}

function formatWatchDate(value) {
  if (!value) {
    return '日期待核';
  }

  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  return value;
}

function App() {
  const { width } = useWindowDimensions();
  const { path, navigate, scroll, top } = useSiteRouter();
  const progress = useRef(null);
  useLayoutEffect(() => progress.current?.reset(), [path]);
  const detailMasterId = getMasterIdFromPath(path);
  const [studyMasterId, setStudyMasterId] = useState('zhang');
  const [answers, setAnswers] = useState(masterAnswerState('zhang'));
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [errorText, setErrorText] = useState('');
  const [formulaExpanded, setFormulaExpanded] = useState(false);

  const isWide = width >= 1040;
  const isTablet = width >= 720;
  const isMobile = width < 720;
  const compact = width < 900;
  const resetStudy = () => {
    setStepIndex(0);
    setAnswers(masterAnswerState(studyMasterId));
    setResult(null);
    setFormulaExpanded(false);
    setErrorText('');
    top();
  };
  const studyMaster = masters[studyMasterId];
  const selectedModule = answers.module ? moduleMeta[answers.module] : null;
  const currentStep = studySteps[stepIndex];

  const navigateToStudyWithMaster = (masterId) => {
    setStudyMasterId(masterId);
    setAnswers(masterAnswerState(masterId));
    setStepIndex(0);
    setResult(null);
    setErrorText('');
    setFormulaExpanded(false);
    navigate('/study');
  };

  const switchStudyMaster = (masterId) => {
    if (masterId === studyMasterId) return;
    top();
    setStudyMasterId(masterId);
    setAnswers(masterAnswerState(masterId));
    setStepIndex(0);
    setResult(null);
    setErrorText('');
    setFormulaExpanded(false);
  };

  const updateSingleValue = (key, value) => {
    setAnswers((current) => {
      const next = { ...current, [key]: value };

      if (key === 'module') {
        next.phase = null;
        next.signs = [];
        next.constitutions = [];
      }

      return next;
    });
    setErrorText('');
    setResult(null);
    setFormulaExpanded(false);
  };

  const updateMultiValue = (key, value) => {
    setAnswers((current) => ({
      ...current,
      [key]: toggleMultiValue(current[key], value),
    }));
    setErrorText('');
    setResult(null);
    setFormulaExpanded(false);
  };

  const goNext = () => {
    const nextError = validateStep(currentStep.key, answers);

    if (nextError) {
      setErrorText(nextError);
      return;
    }

    top();
    if (answers.redflags.length) {
      setResult(computeResult(studyMaster, answers));
      return;
    }
    if (stepIndex < studySteps.length - 1) {
      setStepIndex((current) => current + 1);
      setErrorText('');
      return;
    }

    setResult(computeResult(studyMaster, answers));
    setErrorText('');
    setFormulaExpanded(false);
  };

  const goPrev = () => {
    if (stepIndex === 0) {
      return;
    }

    top();
    setStepIndex((current) => current - 1);
    setErrorText('');
  };

  const openExternal = async (url) => {
    await Linking.openURL(url);
  };

  const renderEvidenceCards = (sourceList) => (
    <View style={styles.evidenceGrid}>
      {sourceList.map((source) => {
        const kind = sourceKind(source);
        return (
          <Pressable
            accessibilityRole="link"
            key={`${source.title}-${source.url}`}
            style={styles.evidenceCard}
            onPress={() => openExternal(source.url)}
          >
            <View style={styles.evidenceTagRow}>
              <Text style={styles.evidenceTypeTag}>{kind}</Text>
              {source.added && <Text style={styles.evidenceUsageTag}>新入馆藏</Text>}
            </View>
            <Text style={styles.evidenceTitle}>{source.title}</Text>
            {!!source.citation && <Text style={styles.evidenceNote}>{source.citation}</Text>}
            <Text style={styles.evidenceNote}>{source.note}</Text>
            <Text style={styles.evidenceLink}>查看来源 ↗</Text>
          </Pressable>
        );
      })}
    </View>
  );

  const renderFormulaPanel = (formula) => {
    const kindCopy = {
      case: {
        heading: '公开医案原方摘录',
        subheading: '出自公开转载病例，仅用于文献研读。',
      },
      rule: {
        heading: '高频用药规律',
        subheading: '这是规律层，不是统一门诊原方。',
      },
      template: {
        heading: '方路模板',
        subheading: '重点看这类方为什么适合该路径。',
      },
    };

    const currentKind = kindCopy[formula.kind] || kindCopy.template;
    const isCase = formula.kind === 'case';
    const literatureCases = formula.literatureCases || [];

    return (
      <View style={styles.primaryPanel}>
        <Text style={styles.panelEyebrow}>公开原案层</Text>
        <Text style={styles.primaryPanelTitle}>{currentKind.heading}</Text>
        <Text style={styles.primaryPanelText}>{currentKind.subheading}</Text>
        <Text style={styles.primaryPanelText}>方义结构：{formula.title}</Text>

        {isCase ? (
          <View style={styles.warningCard}>
            <Text style={styles.warningText}>以下为公开医案原案摘录，仅供文献学习，不对应当前真实个体。</Text>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => setFormulaExpanded((current) => !current)}
            >
              <Text style={styles.secondaryButtonText}>{formulaExpanded ? '收起原案' : '展开原案摘录'}</Text>
            </Pressable>
          </View>
        ) : null}

        {formula.adjustmentNotes?.length ? (
          <View style={styles.adjustmentPanel}>
            <Text style={styles.adjustmentTitle}>本次加减</Text>
            {formula.adjustmentNotes.map((note) => (
              <Text key={note} style={styles.adjustmentText}>
                • {note}
              </Text>
            ))}
          </View>
        ) : null}

        {(!isCase || formulaExpanded) && (
          <>
            <View style={[styles.formulaGrid, isWide && styles.formulaGridWide]}>
              {(
                formula.herbsDetailed || formula.herbs.map(([name, dose]) => ({ name, dose, source: 'base' }))
              ).map((item) => (
                <View
                  key={`${formula.title}-${item.name}`}
                  style={[styles.formulaItem, item.source === 'adjusted' && styles.formulaItemAdjusted]}
                >
                  <Text style={styles.formulaName}>{item.name}</Text>
                  <Text style={styles.formulaDose}>{item.dose}</Text>
                  {item.source === 'adjusted' ? <Text style={styles.formulaBadge}>本次加减</Text> : null}
                </View>
              ))}
            </View>
            <Text style={styles.primaryPanelText}>{formula.usage}</Text>
          </>
        )}

        {!isCase ? <Text style={styles.primaryPanelText}>{formula.caution}</Text> : null}

        {literatureCases.length ? (
          <View style={styles.literatureCasePanel}>
            <Text style={styles.adjustmentTitle}>全文医案参照</Text>
            <Text style={styles.primaryPanelText}>
              以下整理自本地全文归档中的代表性论文，主要补充医案脉络与加减线索，不改变现有三家主线。
            </Text>
            <View style={styles.literatureCaseList}>
              {literatureCases.map((item, index) => (
                <View key={`${formula.title}-${item.title}`} style={styles.literatureScrollShell}>
                  <View style={styles.literatureScrollCap}>
                    <Text style={styles.literatureScrollCapText}>医案卷 {index + 1}</Text>
                  </View>
                  <View style={styles.literatureCaseCard}>
                    <View style={styles.literatureCaseHeader}>
                      <View style={styles.literatureCaseTitleBlock}>
                        <Text style={styles.literatureCaseMetaLabel}>案目</Text>
                        <Text style={styles.literatureCaseTitle}>{item.title}</Text>
                        <Text style={styles.literatureCaseMeta}>{item.citation}</Text>
                      </View>
                    </View>

                    <View style={styles.literatureCaseSection}>
                      <Text style={styles.literatureCaseMetaLabel}>案旨</Text>
                      <Text style={styles.literatureCaseText}>{item.summary}</Text>
                    </View>

                    {item.herbs?.length ? (
                      <View style={styles.literatureCaseSection}>
                        <Text style={styles.literatureCaseMetaLabel}>药味摘录</Text>
                        <View style={[styles.formulaGrid, isWide && styles.formulaGridWide]}>
                          {item.herbs.map(([name, dose]) => (
                            <View key={`${item.title}-${name}`} style={styles.formulaItem}>
                              <Text style={styles.formulaName}>{name}</Text>
                              <Text style={styles.formulaDose}>{dose}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    ) : null}

                    {item.highlights?.length ? (
                      <View style={styles.literatureCaseSection}>
                        <Text style={styles.literatureCaseMetaLabel}>加减提要</Text>
                        <View style={styles.literatureCaseBullets}>
                          {item.highlights.map((point) => (
                            <Text key={point} style={styles.literatureCaseText}>
                              • {point}
                            </Text>
                          ))}
                        </View>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.literatureScrollFoot} />
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  const renderStudyStep = () => {
    if (currentStep.key === 'redflags') {
      return (
        <View style={styles.stepSection}>
          <Text style={styles.inlineNote}>如无急重信号，再继续后续研习。</Text>
          <ChipGrid
            options={commonRedflags}
            values={answers.redflags}
            onPress={(value) => updateMultiValue('redflags', value)}
          />
        </View>
      );
    }

    if (currentStep.key === 'module') {
      const options = getAvailableModules(studyMaster).map((id) => ({
        id,
        label: moduleMeta[id].label,
        note: moduleMeta[id].prompt,
      }));

      return (
        <View style={styles.stepSection}>
          {options.map((option) => (
            <Pressable
              accessibilityRole="radio"
              aria-checked={answers[currentStep.key] === option.id}
              accessibilityState={{ checked: answers[currentStep.key] === option.id }}
              key={option.id}
              style={[styles.optionCard, answers.module === option.id && styles.optionCardSelected]}
              onPress={() => updateSingleValue('module', option.id)}
            >
              <Text style={styles.optionTitle}>{option.label}</Text>
              <Text style={styles.optionMeta}>{option.note}</Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (currentStep.key === 'phase' && selectedModule) {
      return (
        <View style={styles.stepSection}>
          {selectedModule.phases.map((option) => (
            <Pressable
              accessibilityRole="radio"
              aria-checked={answers[currentStep.key] === option.id}
              accessibilityState={{ checked: answers[currentStep.key] === option.id }}
              key={option.id}
              style={[styles.optionCard, answers.phase === option.id && styles.optionCardSelected]}
              onPress={() => updateSingleValue('phase', option.id)}
            >
              <Text style={styles.optionTitle}>{option.label}</Text>
              <Text style={styles.optionMeta}>{option.note}</Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (currentStep.key === 'signs' && selectedModule) {
      return (
        <View style={styles.stepSection}>
          <DualColumnCard
            leftTitle="主导症状"
            rightTitle="伴随线索"
            leftContent={
              <ChipGrid
                options={selectedModule.majorSigns}
                values={answers.signs}
                onPress={(value) => updateMultiValue('signs', value)}
              />
            }
            rightContent={
              <ChipGrid
                options={selectedModule.companionSigns}
                values={answers.signs}
                onPress={(value) => updateMultiValue('signs', value)}
              />
            }
          />
        </View>
      );
    }

    if (currentStep.key === 'constitutions' && selectedModule) {
      return (
        <View style={styles.stepSection}>
          <DualColumnCard
            leftTitle="本虚因素"
            rightTitle="标实因素"
            leftContent={
              <ChipGrid
                options={selectedModule.deficiencyFactors}
                values={answers.constitutions}
                onPress={(value) => updateMultiValue('constitutions', value)}
              />
            }
            rightContent={
              <ChipGrid
                options={selectedModule.excessFactors}
                values={answers.constitutions}
                onPress={(value) => updateMultiValue('constitutions', value)}
              />
            }
          />
        </View>
      );
    }

    return null;
  };

  const renderStudyResult = () => {
    if (!result) {
      return (
        <View style={styles.secondaryPanel}>
          <Text style={styles.panelEyebrow}>结果预位</Text>
          <Text style={styles.secondaryPanelTitle}>终观病机与方义</Text>
          <Text style={styles.secondaryPanelText}>
            完成五步之后，这里会按“结论—推理—治法—原案—证据”的层级展开学术路径。
          </Text>
        </View>
      );
    }

    if (result.type === 'emergency') {
      return (
        <View style={styles.primaryPanel}>
          <Text style={styles.panelEyebrow}>危候分流</Text>
          <Text accessibilityRole="header" role="heading" aria-level={1} style={styles.primaryPanelTitle}>
            先行急重分流
          </Text>
          <Text style={styles.primaryPanelText}>
            当前输入出现脑病相关风险信号，应优先急诊评估，而非继续学习性分型。
          </Text>
          {result.actions.map((item) => (
            <Text key={item} style={styles.primaryPanelBullet}>
              • {item}
            </Text>
          ))}
          {renderEvidenceCards(result.evidence)}
        </View>
      );
    }

    const best = result.best;
    const alternative = result.alternative;
    const copy = buildResultCopy(studyMaster, best, selectedModule, answers);

    return (
      <View style={styles.resultStack}>
        <ChapterHeader
          seal="结"
          eyebrow={studyMaster.name + ' · 研习所得'}
          title="学术路径"
          description={studyMaster.doctrine}
        />
        <View style={styles.primaryPanel}>
          <Text style={styles.panelEyebrow}>结论</Text>
          <Text style={styles.primaryPanelTitle}>{copy.heading}</Text>
          <Text style={styles.primaryPanelText}>{copy.subheading}</Text>
          <View style={styles.tagRow}>
            <Tag text={selectedModule?.label || '病门未定'} />
            <Tag text={copy.phaseLabel} />
            <Tag text={best.therapeutic} />
          </View>
        </View>

        <View style={styles.secondaryPanel}>
          <Text style={styles.panelEyebrow}>推理链</Text>
          <Text style={styles.secondaryPanelTitle}>辨证推理过程</Text>
          {copy.reasoning.map((item) => (
            <View key={item.title} style={styles.reasonCard}>
              <Text style={styles.reasonTitle}>{item.title}</Text>
              <Text style={styles.reasonText}>{item.text}</Text>
            </View>
          ))}
          <View style={styles.warningCard}>
            <Text style={styles.warningText}>{copy.completeness}</Text>
          </View>
        </View>

        <View style={styles.secondaryPanel}>
          <Text style={styles.panelEyebrow}>学术解释</Text>
          <Text style={styles.secondaryPanelTitle}>这一家为何这样看</Text>
          <Text style={styles.secondaryPanelText}>{studyMaster.academicInterpretation}</Text>
          <Text style={styles.secondaryPanelText}>{best.narrative}</Text>
        </View>

        <View style={styles.secondaryPanel}>
          <Text style={styles.panelEyebrow}>治法骨架</Text>
          <Text style={styles.secondaryPanelTitle}>治法与方义</Text>
          <Text style={styles.secondaryPanelText}>治法主轴：{best.therapeutic}</Text>
          <Text style={styles.secondaryPanelText}>
            方义核心：{buildFormulaMeaning(studyMaster, best, copy)}
          </Text>
          <Text style={styles.secondaryPanelText}>学习提示：{copy.completeness}</Text>
        </View>

        {renderFormulaPanel(best.resolvedFormula || best.formula)}

        {alternative ? (
          <View style={styles.secondaryPanel}>
            <Text style={styles.panelEyebrow}>备选路径</Text>
            <Text style={styles.secondaryPanelTitle}>若补足资料，还可对照此路</Text>
            <Text style={styles.secondaryPanelText}>
              若后续补充舌脉、寒热、情志、二便、既往史与诱因，还可与 {alternative.label} 进一步比较。
            </Text>
          </View>
        ) : null}

        <View style={styles.secondaryPanel}>
          <Text style={styles.panelEyebrow}>证据来源</Text>
          <Text style={styles.secondaryPanelTitle}>学脉延伸阅读</Text>
          {renderEvidenceCards(studyMaster.sources)}
        </View>
      </View>
    );
  };

  function renderPage() {
    if (path === '/')
      return (
        <View style={styles.pageStack}>
          <Frontispiece navigate={navigate} />
          <Lineages navigate={navigate} />
          <Shelf preview navigate={navigate} />
          {!!literatureWatch.items.length && <LiteratureWatchPanel limit={3} />}
        </View>
      );
    if (path === '/masters')
      return (
        <View style={styles.pageStack}>
          <ChapterHeader
            seal="脉"
            eyebrow="三家学脉"
            title="同病异论，三家对读"
            description="选择一位医家，查阅学术主张、代表病门与资料出处。"
          />
          <Lineages navigate={navigate} detailed />
        </View>
      );
    if (detailMasterId)
      return (
        <MasterDetailPage
          masterId={detailMasterId}
          isWide={isWide}
          isTablet={isTablet}
          navigateToStudyWithMaster={navigateToStudyWithMaster}
          renderEvidenceCards={renderEvidenceCards}
        />
      );
    if (path === '/library') return <Shelf />;
    if (path === '/method') return <MethodPage isWide={isWide} navigate={navigate} />;
    if (path !== '/study') return <NotFoundPage navigate={navigate} />;
    if (result)
      return (
        <View style={styles.pageStack}>
          <View style={styles.buttonRow}>
            <SecondaryButton
              text="返回修改"
              onPress={() => {
                setResult(null);
                top();
              }}
            />
            <SecondaryButton text="重新研习" onPress={resetStudy} />
          </View>
          {renderStudyResult()}
        </View>
      );
    return (
      <StudyPage
        isMobile={isMobile}
        studyMasterId={studyMasterId}
        switchStudyMaster={switchStudyMaster}
        currentStep={currentStep}
        stepIndex={stepIndex}
        answers={answers}
        errorText={errorText}
        revisit={(step) => {
          setStepIndex(step);
          setErrorText('');
          top();
        }}
        goPrev={goPrev}
        goNext={goNext}
        renderStudyStep={renderStudyStep}
      />
    );
  }

  const nav = <Navigation current={path} navigate={navigate} mobile={compact} />;
  return (
    <PaintingProvider scene={sceneFor(path, stepIndex, result?.type)}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        <View style={styles.appShell}>
          <Backdrop />
          {!compact && nav}
          <ScrollView
            ref={scroll}
            testID="page-scroll"
            keyboardShouldPersistTaps="handled"
            onScroll={(event) => progress.current?.update(event.nativeEvent)}
            scrollEventThrottle={80}
            contentContainerStyle={[
              styles.pageScroll,
              isMobile && styles.pageScrollMobile,
              compact && styles.dockSpace,
            ]}
          >
            <View role={web ? 'main' : undefined} style={path === '/study' && styles.studyWidth}>
              {renderPage()}
            </View>
            <SiteFooter navigate={navigate} openExternal={openExternal} />
          </ScrollView>
          <BackToTop ref={progress} compact={compact} top={top} />
          {compact && nav}
        </View>
      </SafeAreaView>
    </PaintingProvider>
  );
}

function MasterDetailPage({ masterId, isWide, isTablet, navigateToStudyWithMaster, renderEvidenceCards }) {
  const master = masters[masterId];
  const accent = accents[masterId];

  return (
    <View style={styles.pageStack}>
      <ChapterHeader seal="脉" eyebrow={master.title} title={master.name} description={master.doctrine}>
        <View style={styles.heroButtonRow}>
          <PrimaryButton text="进入研习" onPress={() => navigateToStudyWithMaster(masterId)} />
        </View>
      </ChapterHeader>

      <View style={[styles.scrollColumns, isWide && styles.scrollColumnsWide]}>
        <View style={styles.columnMain}>
          <SectionHeading title="学术主轴" />
          <View style={styles.secondaryPanel}>
            {master.detailIntro.map((paragraph) => (
              <Text key={paragraph} style={styles.secondaryPanelText}>
                {paragraph}
              </Text>
            ))}
            {master.academicAxes.map((item) => (
              <Text key={item} style={styles.secondaryPanelText}>
                • {item}
              </Text>
            ))}
          </View>

          <SectionHeading title="研读提要" />
          <View style={[styles.dualGrid, isTablet && styles.dualGridWide]}>
            {master.paperDigests.map((item, index) => (
              <GuideCard
                key={`${master.id}-${index}`}
                step={`0${index + 1}`}
                title={`要点 ${index + 1}`}
                text={item}
              />
            ))}
          </View>

          <SectionHeading title="辨证要点" />
          <View style={[styles.dualGrid, isTablet && styles.dualGridWide]}>
            {master.essence.map((item) => (
              <FeatureCard key={item.title} title={item.title} text={item.text} />
            ))}
          </View>

          <SectionHeading title="学习提示" />
          <View style={styles.secondaryPanel}>
            <Text style={styles.secondaryPanelText}>{master.learningTip}</Text>
          </View>
        </View>

        <View style={styles.columnSide}>
          <SectionHeading title="代表病门" />
          <View style={styles.secondaryPanel}>
            <View style={styles.tagRow}>
              {master.signatureTopics.map((item) => (
                <Tag key={item} accent={accent} text={item} />
              ))}
            </View>
          </View>

          <SectionHeading title="可继续回看的公开资料" />
          {renderEvidenceCards(master.sources)}
        </View>
      </View>
    </View>
  );
}

function StudyPage({
  isMobile,
  studyMasterId,
  switchStudyMaster,
  currentStep,
  stepIndex,
  answers,
  errorText,
  revisit,
  goPrev,
  goNext,
  renderStudyStep,
}) {
  const master = masters[studyMasterId];
  const progress = Math.round(((stepIndex + 1) / studySteps.length) * 100);

  return (
    <View style={styles.pageStack}>
      <MuralHeader study>
        <Kicker seal="习">选择学脉</Kicker>
        <Text style={styles.masterHint}>切换医家将重新开始研习</Text>
        <View style={styles.masterSwitchRow}>
          {orderedMasterIds.map((id) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              aria-pressed={id === studyMasterId}
              accessibilityState={{ selected: id === studyMasterId }}
              style={[styles.masterSwitchCard, id === studyMasterId && styles.masterSwitchCardActive]}
              onPress={() => switchStudyMaster(id)}
            >
              <Text style={[styles.masterSwitchName, id === studyMasterId && styles.masterSwitchNameActive]}>
                {masters[id].name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.studyDoctrine}>{master.doctrine}</Text>
      </MuralHeader>
      <View style={[styles.primaryPanel, isMobile && styles.primaryPanelMobile]}>
        <Frost intensity={19} />
        <View style={[styles.stepHeaderRow, isMobile && styles.stepHeaderRowMobile]}>
          <View style={styles.stepSeal}>
            <Text style={styles.stepSealText}>{`0${stepIndex + 1}`.slice(-2)}</Text>
          </View>
          <View style={styles.stepHeaderCopy}>
            <Text style={styles.panelEyebrow}>研习次第</Text>
            <Text accessibilityRole="header" role="heading" aria-level={1} style={styles.primaryPanelTitle}>
              {currentStep.title}
            </Text>
            <Text style={styles.primaryPanelText}>{currentStep.subtitle}</Text>
          </View>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            {stepIndex + 1} / {studySteps.length}
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>

        {!isMobile && (
          <View style={styles.stepRail}>
            {studySteps.map((step, index) => {
              const active = index === stepIndex;
              const complete = index < stepIndex;
              return (
                <Pressable
                  key={step.key}
                  accessibilityRole="button"
                  accessibilityLabel={(complete ? '回到' : '步骤') + step.nav}
                  disabled={!complete}
                  onPress={() => revisit(index)}
                  style={[
                    styles.stepChip,
                    active && styles.stepChipActive,
                    complete && styles.stepChipComplete,
                  ]}
                >
                  <Text style={[styles.stepChipNumber, (active || complete) && styles.stepChipNumberActive]}>
                    {`0${index + 1}`.slice(-2)}
                  </Text>
                  <Text style={[styles.stepChipText, active && styles.stepChipTextActive]}>{step.nav}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {renderStudyStep()}

        {errorText ? (
          <View style={styles.warningCard}>
            <Text style={styles.warningText}>{errorText}</Text>
          </View>
        ) : null}

        <View style={[styles.buttonRow, isMobile && styles.buttonRowMobile]}>
          <View style={isMobile && styles.buttonFullWidth}>
            <SecondaryButton text="上一步" onPress={goPrev} disabled={stepIndex === 0} />
          </View>
          <View style={isMobile && styles.buttonFullWidth}>
            <PrimaryButton
              text={
                answers.redflags.length
                  ? '查看急重提示'
                  : stepIndex === studySteps.length - 1
                    ? '生成学术路径'
                    : '下一步'
              }
              onPress={goNext}
            />
          </View>
        </View>
        <Text style={styles.inlineNote}>仅作学习性病机归类，不构成临床处方建议。</Text>
      </View>
    </View>
  );
}

function MethodPage({ isWide, navigate }) {
  return (
    <View style={styles.pageStack}>
      <ChapterHeader
        seal="研"
        eyebrow="研究方法"
        title="研究方法与资料边界"
        description="本站依据公开可核验资料，对三位国医大师脑病相关学术内容进行整理。"
      />

      <View style={styles.secondaryPanel}>
        <Text style={styles.secondaryPanelTitle}>怎样读这份馆藏</Text>
        <Text style={styles.secondaryPanelText}>
          公开医案记录个别病例，经验总结反映医家观点。查阅时请区分论文摘要、目录题录和原始医案，留意研究对象与疾病阶段。
        </Text>
        <Text style={styles.secondaryPanelText}>
          本馆仅整理可公开查证的材料，未穷尽封闭数据库。自动检索的线索单独列出，未经复核不纳入馆藏。
        </Text>
        <Text style={styles.secondaryPanelText}>
          研习仅供教学。出现急性偏瘫、意识障碍、持续抽搐、爆炸样头痛等情况，请立即就医。
        </Text>
      </View>

      <View style={[styles.methodPreviewGrid, isWide && styles.methodPreviewGridWide]}>
        {researchCards.map((item) => (
          <MethodCard key={item.title} title={item.title} items={item.body} />
        ))}
      </View>

      <LiteratureWatchPanel limit={6} />

      <View style={styles.secondaryPanel}>
        <Text style={styles.secondaryPanelTitle}>研习次第</Text>
        {homeGuideCards.map((item) => (
          <View key={item.step} style={styles.pathwayListItem}>
            <Text style={styles.pathwayTitle}>
              {item.step} · {item.title}
            </Text>
            <Text style={styles.pathwayText}>{item.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.secondaryPanel}>
        <Text style={styles.secondaryPanelTitle}>版权说明</Text>
        <Text style={styles.secondaryPanelText}>{copyrightNotice}</Text>
      </View>

      <View style={styles.buttonRow}>
        <SecondaryButton text="查阅文献阁" onPress={() => navigate('/library')} />
        <SecondaryButton text="隐私政策" onPress={() => Linking.openURL(siteLinks.privacy)} />
        <SecondaryButton text="支持与联系" onPress={() => Linking.openURL(siteLinks.support)} />
      </View>
    </View>
  );
}

function NotFoundPage({ navigate }) {
  return (
    <View style={styles.pageStack}>
      <View style={styles.secondaryPanel}>
        <Text accessibilityRole="header" role="heading" aria-level={1} style={styles.secondaryPanelTitle}>
          未找到此卷
        </Text>
        <Text style={styles.secondaryPanelText}>
          当前路径不在站点结构内，已为你保留返回首页与进入研习入口。
        </Text>
        <View style={styles.buttonRow}>
          <SecondaryButton text="返回首页" onPress={() => navigate('/')} />
          <PrimaryButton text="继续研习" onPress={() => navigate('/study')} />
        </View>
      </View>
    </View>
  );
}

function SectionHeading({ title }) {
  return (
    <View style={styles.sectionHeading}>
      <Text accessibilityRole="header" role="heading" aria-level={2} style={styles.sectionTitle}>
        {title}
      </Text>
      <ChapterRule />
    </View>
  );
}

function PrimaryButton({ text, onPress }) {
  return (
    <Pressable accessibilityRole="button" style={styles.primaryButton} onPress={onPress}>
      <Text style={styles.primaryButtonText}>{text}</Text>
    </Pressable>
  );
}

function SecondaryButton({ text, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      style={[styles.secondaryButton, disabled && styles.secondaryButtonDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.secondaryButtonText, disabled && styles.secondaryButtonTextDisabled]}>{text}</Text>
    </Pressable>
  );
}

function Tag({ text, accent }) {
  return (
    <View style={[styles.tag, accent && { borderColor: accent }]}>
      <Text style={[styles.tagText, accent && { color: accent }]}>{text}</Text>
    </View>
  );
}

function FeatureCard({ title, text }) {
  return (
    <View style={styles.featureCard}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

function GuideCard({ step, title, text }) {
  return (
    <View style={styles.guideCard}>
      <Text style={styles.guideStep}>{step}</Text>
      <Text style={styles.guideTitle}>{title}</Text>
      <Text style={styles.guideText}>{text}</Text>
    </View>
  );
}

function MethodCard({ title, items }) {
  return (
    <View style={styles.methodCard}>
      <Text style={styles.methodCardTitle}>{title}</Text>
      {items.map((item) => (
        <Text key={item} style={styles.methodCardItem}>
          • {item}
        </Text>
      ))}
    </View>
  );
}

function LiteratureWatchPanel({ limit = 6 }) {
  const visibleItems = literatureWatch.items.slice(0, limit);

  return (
    <View style={styles.secondaryPanel}>
      <Text style={styles.panelEyebrow}>自动追踪</Text>
      <Text style={styles.secondaryPanelTitle}>公开线索 · 待复核</Text>
      <Text style={styles.secondaryPanelText}>{literatureWatch.note}</Text>
      {!!visibleItems.length && (
        <Text style={styles.secondaryPanelText}>
          上次线索文件生成于{' '}
          {literatureWatch.generatedAt ? formatWatchDate(literatureWatch.generatedAt) : '尚未生成'}
        </Text>
      )}

      {visibleItems.length === 0 ? (
        <Text style={styles.secondaryPanelText}>暂无待复核线索。已整理资料请在文献阁查阅。</Text>
      ) : (
        <View style={styles.evidenceGrid}>
          {visibleItems.map((item) => (
            <Pressable
              accessibilityRole="link"
              key={item.id}
              style={styles.evidenceCard}
              onPress={() => Linking.openURL(item.url)}
            >
              <View style={styles.evidenceTagRow}>
                <Text style={styles.evidenceTypeTag}>{watchMasterNames[item.masterId]}</Text>
                <Text style={styles.evidenceUsageTag}>{item.sourceType}</Text>
              </View>
              <Text style={styles.evidenceTitle}>{item.title}</Text>
              <Text style={styles.evidenceNote}>{item.snippet}</Text>
              <Text style={styles.evidenceNote}>
                {item.publishedAt ? '发表日期' : '发现日期'}　
                {formatWatchDate(item.publishedAt || item.discoveredAt)}
              </Text>
              <Text style={styles.evidenceLink}>查看来源 ↗</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function DualColumnCard({ leftTitle, rightTitle, leftContent, rightContent }) {
  return (
    <View style={styles.dualColumnCard}>
      <View style={styles.dualColumnItem}>
        <Text style={styles.dualColumnTitle}>{leftTitle}</Text>
        {leftContent}
      </View>
      <View style={styles.dualColumnItem}>
        <Text style={styles.dualColumnTitle}>{rightTitle}</Text>
        {rightContent}
      </View>
    </View>
  );
}

function ChipGrid({ options, values, onPress }) {
  return (
    <View style={styles.chipGrid}>
      {options.map((item) => {
        const label = typeof item === 'string' ? item : item.label;
        const selected = values.includes(label);
        return (
          <Pressable
            key={label}
            accessibilityRole="checkbox"
            aria-checked={selected}
            accessibilityState={{ checked: selected }}
            style={[styles.choiceChip, selected && styles.choiceChipSelected]}
            onPress={() => onPress(label)}
          >
            <Text style={[styles.choiceChipText, selected && styles.choiceChipTextSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SiteFooter({ navigate, openExternal }) {
  return (
    <View role={web ? 'contentinfo' : undefined} style={styles.footer}>
      <Colophon />
      <Text style={styles.footerClosing}>循证读案，师古知新。</Text>

      <View style={styles.footerLinks}>
        <Pressable accessibilityRole="button" onPress={() => navigate('/')}>
          <Text style={styles.footerLink}>首页</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigate('/masters')}>
          <Text style={styles.footerLink}>三家学脉</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigate('/study')}>
          <Text style={styles.footerLink}>研习入口</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigate('/library')}>
          <Text style={styles.footerLink}>文献阁</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigate('/method')}>
          <Text style={styles.footerLink}>研究方法</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => openExternal(siteLinks.support)}>
          <Text style={styles.footerLink}>支持与联系</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => openExternal(siteLinks.privacy)}>
          <Text style={styles.footerLink}>隐私政策</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => openExternal(siteLinks.github)}>
          <Text style={styles.footerLink}>项目源码</Text>
        </Pressable>
      </View>
      <Text style={styles.footerNote}>
        未经许可，禁止对本站页面内容、整理结构、图文材料进行转载、镜像、摘编或商业性使用。
      </Text>
      <Text style={styles.footerNote}>
        如有版权异议、资料更正、下架请求或商务合作，请联系 cn20230818@gmail.com。
      </Text>
    </View>
  );
}

const colors = {
  bg: '#081e1d',
  bgRaised: 'rgba(9,34,35,.45)',
  card: 'rgba(7,31,32,.50)',
  cardSoft: 'rgba(12,36,37,.42)',
  cardLight: '#f3cd91',
  line: 'rgba(243,238,208,.31)',
  gold: '#f5ce90',
  goldSoft: '#ac946b',
  ink: '#fff1d8',
  inkSoft: '#ebecdf',
  red: '#ffb99a',
  jade: '#aadfcd',
  blue: '#a7cdd3',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  appShell: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pageScroll: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 1248,
    padding: 24,
    paddingBottom: 52,
    gap: 28,
  },
  pageScrollMobile: { paddingHorizontal: 14, paddingTop: 16 },
  dockSpace: {
    paddingBottom: Platform.OS === 'web' ? 'calc(110px + env(safe-area-inset-bottom, 0px))' : 116,
  },
  studyWidth: { width: '100%', maxWidth: 900, alignSelf: 'center' },
  pageStack: {
    gap: 24,
  },
  heroButtonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: colors.gold,
  },
  primaryButtonText: {
    color: '#1a130d',
    fontSize: 15,
    fontWeight: '800',
    fontFamily: fontStacks.sans,
  },
  secondaryButton: {
    ...glass,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#0a28295c',
  },
  secondaryButtonDisabled: {
    opacity: 0.45,
  },
  secondaryButtonText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: fontStacks.sans,
  },
  secondaryButtonTextDisabled: {
    color: colors.inkSoft,
  },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionTitle: {
    flexShrink: 1,
    color: colors.ink,
    fontSize: 26,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  featureCard: {
    ...glass,
    flex: 1,
    backgroundColor: colors.bgRaised,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 21,
    padding: 20,
    gap: 10,
  },
  featureTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  featureText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 24,
    fontFamily: fontStacks.sans,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cardSoft,
  },
  tagText: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: fontStacks.sans,
  },
  methodPreviewGrid: {
    gap: 16,
  },
  methodPreviewGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  methodCard: {
    ...glass,
    flexGrow: 1,
    flexBasis: 'auto',
    minWidth: 220,
    backgroundColor: colors.bgRaised,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 21,
    padding: 18,
    gap: 8,
  },
  methodCardTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  methodCardItem: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 23,
    fontFamily: fontStacks.sans,
  },
  scrollColumns: {
    gap: 18,
  },
  scrollColumnsWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  columnMain: {
    flex: 1.2,
    gap: 22,
  },
  columnSide: {
    flex: 0.8,
    gap: 22,
  },
  secondaryPanel: {
    ...glass,
    overflow: 'hidden',
    backgroundColor: colors.bgRaised,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 21,
    padding: 20,
    gap: 14,
  },
  primaryPanel: {
    overflow: 'hidden',
    ...glass,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.goldSoft,
    borderRadius: 18,
    padding: 22,
    gap: 16,
  },
  primaryPanelMobile: {
    padding: 16,
    gap: 14,
  },
  panelEyebrow: {
    color: colors.gold,
    fontSize: 12,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  primaryPanelTitle: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 38,
    fontFamily: fontStacks.serif,
  },
  primaryPanelText: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 25,
    fontFamily: fontStacks.sans,
  },
  primaryPanelBullet: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 25,
    fontFamily: fontStacks.sans,
  },
  secondaryPanelTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  secondaryPanelText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 24,
    fontFamily: fontStacks.sans,
  },
  dualGrid: {
    gap: 14,
  },
  dualGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  guideCard: {
    ...glass,
    flexGrow: 1,
    flexBasis: 'auto',
    minWidth: 220,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 21,
    padding: 18,
    gap: 8,
  },
  guideStep: {
    color: colors.gold,
    fontSize: 12,
    letterSpacing: 1.8,
    fontWeight: '700',
    fontFamily: fontStacks.sans,
  },
  guideTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  guideText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 23,
    fontFamily: fontStacks.sans,
  },
  pathwayListItem: {
    gap: 6,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  pathwayTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    fontFamily: fontStacks.serif,
  },
  pathwayText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: fontStacks.sans,
  },
  evidenceGrid: {
    gap: 12,
  },
  evidenceCard: {
    ...glass,
    flexGrow: 1,
    flexBasis: 'auto',
    width: '100%',
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  evidenceTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  evidenceTypeTag: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: fontStacks.sans,
  },
  evidenceUsageTag: {
    color: colors.jade,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: fontStacks.sans,
  },
  evidenceTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    fontFamily: fontStacks.serif,
  },
  evidenceNote: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: fontStacks.sans,
  },
  evidenceLink: {
    color: colors.jade,
    fontSize: 13,
    textDecorationLine: 'underline',
    fontFamily: fontStacks.sans,
  },
  masterHint: { color: '#f0e3cf', fontSize: 13 },
  studyDoctrine: { fontFamily: serif, fontSize: 16, lineHeight: 24, color: '#fff1dd' },
  masterSwitchRow: {
    width: '100%',
    maxWidth: 355,
    flexDirection: 'row',
    gap: 8,
  },
  masterSwitchCard: {
    ...glass,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 6,
    gap: 6,
  },
  masterSwitchCardActive: {
    borderColor: colors.gold,
    backgroundColor: colors.cardLight,
  },
  masterSwitchName: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  masterSwitchNameActive: {
    color: '#172b24',
  },
  stepHeaderRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  stepHeaderRowMobile: {
    gap: 10,
  },
  stepHeaderCopy: {
    flex: 1,
    gap: 6,
  },
  stepSeal: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#873e2a',
    borderWidth: 1,
    borderColor: '#dc9a6b',
  },
  stepSealText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressText: {
    color: colors.inkSoft,
    fontSize: 13,
    width: 48,
    fontFamily: fontStacks.sans,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#1b3835',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.gold,
  },
  stepRail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stepChip: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cardSoft,
  },
  stepChipActive: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(181,126,54,.31)',
  },
  stepChipComplete: {
    borderColor: colors.goldSoft,
    backgroundColor: '#19554c7d',
  },
  stepChipNumber: {
    color: colors.inkSoft,
    fontSize: 11,
    letterSpacing: 1,
    fontFamily: fontStacks.serif,
  },
  stepChipNumberActive: {
    color: colors.gold,
  },
  stepChipText: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: fontStacks.sans,
  },
  stepChipTextActive: {
    color: colors.ink,
  },
  stepSection: {
    gap: 14,
  },
  inlineNote: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 21,
    fontFamily: fontStacks.sans,
  },
  optionCard: {
    ...glass,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  optionCardSelected: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(181,126,54,.31)',
  },
  optionTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  optionMeta: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: fontStacks.sans,
  },
  dualColumnCard: {
    gap: 12,
  },
  dualColumnItem: {
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 21,
    padding: 16,
    gap: 10,
  },
  dualColumnTitle: {
    color: colors.gold,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choiceChip: {
    ...glass,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    maxWidth: '100%',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#15393863',
  },
  choiceChipSelected: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(181,126,54,.31)',
  },
  choiceChipText: {
    flexShrink: 1,
    color: colors.inkSoft,
    fontSize: 14,
    fontFamily: fontStacks.sans,
  },
  choiceChipTextSelected: {
    color: colors.ink,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  buttonRowMobile: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  buttonFullWidth: {
    flex: 1,
  },
  resultStack: {
    gap: 18,
  },
  reasonCard: {
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  reasonTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  reasonText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: fontStacks.sans,
  },
  warningCard: {
    backgroundColor: '#2a1b13',
    borderWidth: 1,
    borderColor: colors.goldSoft,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  warningText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: fontStacks.sans,
  },
  formulaGrid: {
    gap: 10,
  },
  formulaGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  formulaItem: {
    minWidth: 180,
    flexGrow: 1,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  formulaItemAdjusted: {
    borderColor: colors.goldSoft,
    backgroundColor: '#271c14',
  },
  formulaName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  formulaDose: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 20,
    fontFamily: fontStacks.sans,
  },
  formulaBadge: {
    color: colors.gold,
    fontSize: 11,
    letterSpacing: 1,
    fontFamily: fontStacks.sans,
  },
  adjustmentPanel: {
    gap: 6,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#5d472d',
    backgroundColor: '#22170f',
  },
  adjustmentTitle: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: fontStacks.serif,
  },
  adjustmentText: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 20,
    fontFamily: fontStacks.sans,
  },
  literatureCasePanel: {
    gap: 12,
    marginTop: 4,
  },
  literatureCaseList: {
    gap: 16,
  },
  literatureScrollShell: {
    gap: 0,
  },
  literatureScrollCap: {
    alignSelf: 'flex-start',
    minWidth: 104,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#6a4d2c',
    backgroundColor: '#2d1f14',
  },
  literatureScrollCapText: {
    color: colors.gold,
    fontSize: 12,
    letterSpacing: 1.2,
    fontFamily: fontStacks.serif,
    fontWeight: '700',
  },
  literatureCaseCard: {
    gap: 14,
    padding: 16,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    borderWidth: 1,
    borderColor: '#6a4d2c',
    backgroundColor: '#20160f',
  },
  literatureScrollFoot: {
    alignSelf: 'flex-end',
    width: 72,
    height: 8,
    marginTop: -1,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#5c4428',
    backgroundColor: '#24180f',
  },
  literatureCaseHeader: {
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201, 150, 82, 0.14)',
  },
  literatureCaseTitleBlock: {
    gap: 6,
  },
  literatureCaseSection: {
    gap: 10,
  },
  literatureCaseMetaLabel: {
    color: colors.gold,
    fontSize: 12,
    letterSpacing: 1.4,
    fontFamily: fontStacks.sans,
  },
  literatureCaseTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    fontFamily: fontStacks.serif,
  },
  literatureCaseMeta: {
    color: colors.gold,
    fontSize: 12,
    letterSpacing: 0.6,
    fontFamily: fontStacks.sans,
  },
  literatureCaseText: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 21,
    fontFamily: fontStacks.sans,
  },
  literatureCaseBullets: {
    gap: 8,
  },
  footer: {
    ...glass,
    padding: 22,
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 24,
    backgroundColor: 'rgba(7,26,25,.43)',
  },
  footerClosing: {
    letterSpacing: 3,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontStacks.serif,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 18,
  },
  footerNote: {
    textAlign: 'center',
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 22,
    maxWidth: 980,
    fontFamily: fontStacks.sans,
  },
  footerLink: {
    lineHeight: 44,
    color: '#cceae1',
    fontSize: 14,
    fontFamily: fontStacks.sans,
  },
});

export default App;
