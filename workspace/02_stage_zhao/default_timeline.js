/* ============================================================
   MAGIC 默认时间轴（自动生成，请勿手工修改本文件）
   唯一来源：workspace/schema/example_timeline.json
   生成目的：file:// 离线双击舞台时浏览器禁止 fetch 本地 JSON，
   故以 JS 全局变量提供同一份数据（Z-2 单一来源）。
   ============================================================ */
window.MAGIC_DEFAULT_TIMELINE = {
  "schema_version": "1.0.0",
  "project_id": "magic_v1_vertical_slice",
  "title": "电化学界面演化：锂离子脱嵌与双电层重构（引擎验证示范）",
  "topic_domain": "材料化学 · 电化学界面",
  "timing_status": "aligned",
  "ab_variant": "baseline_engine",
  "stage_config": {
    "width": 1920,
    "height": 1080,
    "fps": 30,
    "stage_html": "../02_stage_zhao/stage_template.html"
  },
  "profiles": {
    "classroom": {
      "label": "课堂常速分段版（含末帧自动暂停）",
      "layout": "16x9",
      "concat": false,
      "generate_player": true
    },
    "social_fast": {
      "label": "抖音/科普高速合并版（9:16 封装）",
      "layout": "9x16_preset",
      "concat": true,
      "generate_player": false
    }
  },
  "segments": [
    {
      "segment_id": "seg_01_cartoon_interact",
      "title": "第 1 节：开路平衡态与卡通数字人手推锂离子充电演示",
      "avatar_mode": "cartoon",
      "pause_after_in_classroom": true,
      "classroom_prompt": "【课堂停顿】请同学们思考：为什么外加充电偏压时，Li+ 必须先脱除溶剂化鞘才能嵌入石墨层间？",
      "narration_text": "先看开路平衡态，锂离子稳稳待在右侧正极晶格里。现在我们走过去给体系施加充电电压，直接把这颗锂离子推过中央隔膜，看它嵌入左侧负极石墨层。",
      "backdrop": {
        "type": "image",
        "src": "../02_stage_zhao/assets/bg.png",
        "loop": false
      },
      "hd_avatar": null,
      "timings": {
        "classroom": {
          "duration_ms": 9500,
          "audio_src": null,
          "cue_times": {
            "c1_intro": 0,
            "c1_walk": 2600,
            "c1_push_ion": 4800
          }
        },
        "social_fast": {
          "duration_ms": 7200,
          "audio_src": null,
          "cue_times": {
            "c1_intro": 0,
            "c1_walk": 1800,
            "c1_push_ion": 3400
          }
        }
      },
      "cues": [
        {
          "cue_id": "c1_intro",
          "trigger_text": "先看开路平衡态",
          "subtitle": "开路平衡态：Li⁺ 稳定嵌存于右侧正极层状晶格中",
          "stage": {
            "badge": "SEG 01 · CARTOON RIG",
            "title": "开路平衡态：Li⁺ 稳定晶格占位",
            "desc": "常规讲解段采用舞台内置 2D 卡通数字人，无需外部视频重渲即可与元素精准互动。",
            "camera": {
              "scale": 1.0,
              "tx": 0,
              "ty": 0
            },
            "ion_positions": [
              [
                1650,
                400
              ],
              [
                1688,
                520
              ],
              [
                1650,
                640
              ]
            ],
            "ion_color": "#fbbf24",
            "flow_opacity": 0.25,
            "flow_reverse": false,
            "edl_opacity": 0.0,
            "spotlight": null
          },
          "avatar": {
            "action": "idle",
            "x": 1420,
            "y": 875,
            "facing": "right",
            "mood": "explain",
            "speaking": true
          }
        },
        {
          "cue_id": "c1_walk",
          "trigger_text": "现在我们走过去",
          "subtitle": "施加充电偏压：卡通教师走向电极界面准备演示脱嵌过程",
          "stage": {
            "badge": "SEG 01 · WALK INTERACT",
            "title": "施加充电偏压：准备跨膜迁移",
            "desc": "数字人通过 walk_to 走近中央电解液区域，视线和动作自然引导观众注意力。",
            "camera": {
              "scale": 1.04,
              "tx": 40,
              "ty": 0
            },
            "ion_positions": [
              [
                1560,
                400
              ],
              [
                1500,
                520
              ],
              [
                1560,
                640
              ]
            ],
            "ion_color": "#38bdf8",
            "flow_opacity": 0.65,
            "flow_reverse": false,
            "edl_opacity": 0.2,
            "spotlight": null
          },
          "avatar": {
            "action": "walk_to",
            "x": 1060,
            "y": 875,
            "facing": "left",
            "duration_ms": 1800,
            "mood": "emphasize",
            "speaking": true
          }
        },
        {
          "cue_id": "c1_push_ion",
          "trigger_text": "直接把这颗锂离子推过中央隔膜",
          "subtitle": "伸手联动：Li⁺ 穿过隔膜嵌入负极石墨层，同时激活界面双电层",
          "stage": {
            "badge": "SEG 01 · REACH & PUSH",
            "title": "充电脱嵌：手势联动推动 Li⁺ 跨膜",
            "desc": "reach_to 动作驱动卡通人伸手触碰离子并带动全部 Li⁺ 同步迁移至左侧石墨层。",
            "camera": {
              "scale": 1.12,
              "tx": 180,
              "ty": -10
            },
            "ion_positions": [
              [
                257,
                400
              ],
              [
                215,
                520
              ],
              [
                257,
                640
              ]
            ],
            "ion_color": "#00f0ff",
            "flow_opacity": 1.0,
            "flow_reverse": false,
            "edl_opacity": 0.85,
            "spotlight": {
              "x": 332,
              "y": 520,
              "r": 115,
              "label": "负极固液界面双电层 (EDL)"
            }
          },
          "avatar": {
            "action": "reach_to",
            "x": 840,
            "y": 825,
            "facing": "left",
            "target_x": 332,
            "target_y": 520,
            "prop_id": "ion-2",
            "drag_to": [
              215,
              520
            ],
            "duration_ms": 1600,
            "mood": "celebrate",
            "speaking": true
          }
        }
      ]
    },
    {
      "segment_id": "seg_02_hd_climax",
      "title": "第 2 节（电影级高潮）：双电层重构特写与高清数字人三明治合成",
      "avatar_mode": "hd_climax",
      "pause_after_in_classroom": true,
      "classroom_prompt": "【课堂停顿】观察此时前景高亮区：高潮段底层可替换为 4K AI 电影级空镜视频，中层为高清真人数字人，顶层为精准界面标注。",
      "narration_text": "把镜头拉近到纳米级固液界面！在这一关键瞬间，溶剂化鞘层脱除，双电层剧烈重构，这正是决定电池快充动力学与析锂风险的核心瓶颈。",
      "backdrop": {
        "type": "image",
        "src": "../02_stage_zhao/assets/bg.png",
        "loop": true
      },
      "hd_avatar": {
        "src": "../02_stage_zhao/assets/hd_avatar/climax_green.mp4",
        "keying": "chromakey",
        "key_color": "#00ff00",
        "similarity": 0.22,
        "blend": 0.08,
        "rect": {
          "x": 1240,
          "y": 240,
          "w": 620,
          "h": 840
        }
      },
      "timings": {
        "classroom": {
          "duration_ms": 6500,
          "audio_src": null,
          "cue_times": {
            "c2_zoom_climax": 0,
            "c2_edl_callout": 2800
          }
        },
        "social_fast": {
          "duration_ms": 4800,
          "audio_src": null,
          "cue_times": {
            "c2_zoom_climax": 0,
            "c2_edl_callout": 2000
          }
        }
      },
      "cues": [
        {
          "cue_id": "c2_zoom_climax",
          "trigger_text": "把镜头拉近到纳米级固液界面",
          "subtitle": "电影级高潮段：切入高清生物特征数字人（Layer 1）与纳米界面特写",
          "stage": {
            "badge": "SEG 02 · HD CLIMAX SANDWICH",
            "title": "高潮特写：纳米界面溶剂化鞘脱除",
            "desc": "高潮段自动隐藏 2D 卡通人，渲染透明前景层与底层电影级空镜，由 FFmpeg 夹入高清数字人。",
            "camera": {
              "scale": 1.24,
              "tx": 340,
              "ty": -25
            },
            "ion_positions": [
              [
                257,
                400
              ],
              [
                215,
                520
              ],
              [
                257,
                640
              ]
            ],
            "ion_color": "#00f0ff",
            "flow_opacity": 1.0,
            "flow_reverse": false,
            "edl_opacity": 1.0,
            "spotlight": {
              "x": 332,
              "y": 520,
              "r": 140,
              "label": "去溶剂化能垒 · 快充瓶颈"
            }
          },
          "avatar": {
            "action": "handoff_hd",
            "x": 1450,
            "y": 875,
            "facing": "left",
            "speaking": true,
            "fade_ms": 400
          }
        },
        {
          "cue_id": "c2_edl_callout",
          "trigger_text": "决定电池快充动力学与析锂风险",
          "subtitle": "三明治前景层：激光指引线直接越过高清数字人指向 EDL 核心区",
          "stage": {
            "badge": "SEG 02 · FOREGROUND OVERLAY",
            "title": "双电层重构：快充动力学与析锂边界",
            "desc": "精确科学标注位于 Layer 2 前景层，确保 4K 电影级氛围下关键物理量零模糊、零遮挡。",
            "camera": {
              "scale": 1.28,
              "tx": 380,
              "ty": -15
            },
            "ion_positions": [
              [
                245,
                415
              ],
              [
                205,
                520
              ],
              [
                245,
                625
              ]
            ],
            "ion_color": "#38bdf8",
            "flow_opacity": 0.9,
            "flow_reverse": false,
            "edl_opacity": 1.0,
            "spotlight": {
              "x": 332,
              "y": 520,
              "r": 155,
              "label": "界面过电位 ↑ → 析锂风险"
            }
          },
          "avatar": {
            "action": "handoff_hd",
            "x": 1450,
            "y": 875,
            "facing": "left",
            "speaking": true,
            "fade_ms": 400
          }
        }
      ]
    },
    {
      "segment_id": "seg_03_discharge_summary",
      "title": "第 3 节：放电回嵌与教鞭指向总结",
      "avatar_mode": "cartoon",
      "pause_after_in_classroom": false,
      "classroom_prompt": "",
      "narration_text": "最后接通外部负载进入放电态，看教鞭指出的反向能量流，锂离子自发回嵌正极晶格，化学能转化为电能输出。",
      "backdrop": {
        "type": "image",
        "src": "../02_stage_zhao/assets/bg.png",
        "loop": false
      },
      "hd_avatar": null,
      "timings": {
        "classroom": {
          "duration_ms": 6000,
          "audio_src": null,
          "cue_times": {
            "c3_point_flow": 0,
            "c3_celebrate": 3400
          }
        },
        "social_fast": {
          "duration_ms": 4500,
          "audio_src": null,
          "cue_times": {
            "c3_point_flow": 0,
            "c3_celebrate": 2400
          }
        }
      },
      "cues": [
        {
          "cue_id": "c3_point_flow",
          "trigger_text": "看教鞭指出的反向能量流",
          "subtitle": "放电回嵌：卡通教师举起激光教鞭，精准指向跨膜回流路径",
          "stage": {
            "badge": "SEG 03 · POINTER INTERACT",
            "title": "放电过程：自发氧化还原与离子回流",
            "desc": "point_at 自动解算手臂与教鞭朝向角度，实时射出激光指示线锁定中央隔膜能量流。",
            "camera": {
              "scale": 1.0,
              "tx": 0,
              "ty": 0
            },
            "ion_positions": [
              [
                1180,
                400
              ],
              [
                1032,
                520
              ],
              [
                1180,
                640
              ]
            ],
            "ion_color": "#10b981",
            "flow_opacity": 0.95,
            "flow_reverse": true,
            "edl_opacity": 0.0,
            "spotlight": {
              "x": 953,
              "y": 520,
              "r": 120,
              "label": "Li⁺ 跨隔膜自发回流"
            }
          },
          "avatar": {
            "action": "point_at",
            "x": 1460,
            "y": 875,
            "facing": "left",
            "target_x": 953,
            "target_y": 520,
            "use_pointer": true,
            "mood": "explain",
            "speaking": true
          }
        },
        {
          "cue_id": "c3_celebrate",
          "trigger_text": "化学能转化为电能输出",
          "subtitle": "全流程闭环：同一时间轴一键输出课堂常速分段版与抖音高速合并版",
          "stage": {
            "badge": "SEG 03 · SUMMARY",
            "title": "能量释放完成 · 同一时间轴双模交付",
            "desc": "Li⁺ 回到正极晶格；课堂版自动支持断点停顿，抖音版直接无缝衔接导出。",
            "camera": {
              "scale": 1.0,
              "tx": 0,
              "ty": 0
            },
            "ion_positions": [
              [
                1650,
                400
              ],
              [
                1688,
                520
              ],
              [
                1650,
                640
              ]
            ],
            "ion_color": "#10b981",
            "flow_opacity": 0.4,
            "flow_reverse": true,
            "edl_opacity": 0.0,
            "spotlight": null
          },
          "avatar": {
            "action": "react",
            "x": 1460,
            "y": 875,
            "facing": "left",
            "mood": "celebrate",
            "speaking": true
          }
        }
      ]
    }
  ]
};
