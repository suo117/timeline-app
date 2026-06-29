// Supabase 配置文件
// 请替换为您自己的 Supabase 项目信息
const SUPABASE_CONFIG = {
    url: 'https://kehpbuvzclxhnpuqhizi.supabase.co',
    key: 'sb_publishable_7KDU9MxCRgKAXO9A3tB1Dg_U8gAcfG1'
};

// 使用 REST API 直接调用，绕过浏览器存储限制
const DB = {
    // 用户相关操作
    users: {
        async create(userData) {
            console.log('=== REST API: 创建用户 ===');
            console.log('用户数据:', JSON.stringify(userData));
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/users`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(userData)
                });
                
                console.log('响应状态:', response.status);
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建用户失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                console.log('用户创建成功:', JSON.stringify(data));
                return data;
            } catch (e) {
                console.error('创建用户异常:', e.message);
                return null;
            }
        },
        
        async findByUsername(username) {
            console.log('=== REST API: 查询用户 ===');
            console.log('用户名:', username);
            
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/users?username=eq.${encodeURIComponent(username)}`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                console.log('响应状态:', response.status);
                
                if (!response.ok) {
                    console.error('查询用户失败');
                    return null;
                }
                
                const data = await response.json();
                console.log('查询结果:', JSON.stringify(data));
                
                if (data && data.length > 0) {
                    return data[0];
                }
                return null;
            } catch (e) {
                console.error('查询用户异常:', e.message);
                return null;
            }
        },
        
        async findById(id) {
            console.log('=== REST API: 按ID查询用户 ===');
            console.log('用户ID:', id);
            
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/users?id=eq.${id}`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('查询用户失败');
                    return null;
                }
                
                const data = await response.json();
                if (data && data.length > 0) {
                    return data[0];
                }
                return null;
            } catch (e) {
                console.error('查询用户异常:', e.message);
                return null;
            }
        }
    },
    
    // 任务相关操作
    tasks: {
        async getAll(userId) {
            console.log('=== REST API: 获取任务列表 ===');
            console.log('用户ID:', userId);
            
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/tasks?user_id=eq.${userId}&order=date.desc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取任务失败');
                    return [];
                }
                
                const data = await response.json();
                console.log('任务列表:', JSON.stringify(data));
                return data || [];
            } catch (e) {
                console.error('获取任务异常:', e.message);
                return [];
            }
        },
        
        async create(taskData) {
            console.log('=== REST API: 创建任务 ===');
            console.log('任务数据:', JSON.stringify(taskData));
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/tasks`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(taskData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建任务失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                console.log('任务创建成功:', JSON.stringify(data));
                return data;
            } catch (e) {
                console.error('创建任务异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            console.log('=== REST API: 更新任务 ===');
            console.log('任务ID:', id);
            console.log('更新数据:', JSON.stringify(updates));
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/tasks?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新任务失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新任务异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            console.log('=== REST API: 删除任务 ===');
            console.log('任务ID:', id);
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/tasks?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除任务失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除任务异常:', e.message);
                return false;
            }
        }
    },
    
    // 心情相关操作
    moods: {
        async getAll(userId) {
            console.log('=== REST API: 获取心情记录 ===');
            console.log('用户ID:', userId);
            
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/moods?user_id=eq.${userId}&order=date.desc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取心情记录失败');
                    return [];
                }
                
                const data = await response.json();
                return data || [];
            } catch (e) {
                console.error('获取心情记录异常:', e.message);
                return [];
            }
        },
        
        async create(moodData) {
            console.log('=== REST API: 创建心情记录 ===');
            console.log('心情数据:', JSON.stringify(moodData));
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/moods`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(moodData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建心情记录失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data;
            } catch (e) {
                console.error('创建心情记录异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            console.log('=== REST API: 更新心情记录 ===');
            console.log('记录ID:', id);
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/moods?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新心情记录失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新心情记录异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            console.log('=== REST API: 删除心情记录 ===');
            console.log('记录ID:', id);
            
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/moods?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除心情记录失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除心情记录异常:', e.message);
                return false;
            }
        }
    },
    
    // 标签相关操作
    tags: {
        async getAll(userId) {
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/tags?user_id=eq.${userId}&order=name.asc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取标签失败');
                    return [];
                }
                
                const data = await response.json();
                return data || [];
            } catch (e) {
                console.error('获取标签异常:', e.message);
                return [];
            }
        },
        
        async create(tagData) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/tags`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(tagData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建标签失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data;
            } catch (e) {
                console.error('创建标签异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/tags?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新标签失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新标签异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/tags?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除标签失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除标签异常:', e.message);
                return false;
            }
        }
    },
    
    // 习惯相关操作
    habits: {
        async getAll(userId) {
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/habits?user_id=eq.${userId}&order=created_at.desc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取习惯失败');
                    return [];
                }
                
                const data = await response.json();
                return data || [];
            } catch (e) {
                console.error('获取习惯异常:', e.message);
                return [];
            }
        },
        
        async create(habitData) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/habits`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(habitData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建习惯失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data;
            } catch (e) {
                console.error('创建习惯异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/habits?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新习惯失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新习惯异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/habits?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除习惯失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除习惯异常:', e.message);
                return false;
            }
        }
    },
    
    // 习惯打卡记录相关操作
    habitRecords: {
        async getAll(userId) {
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/habit_records?user_id=eq.${userId}&order=date.desc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取习惯打卡记录失败');
                    return [];
                }
                
                const data = await response.json();
                return data || [];
            } catch (e) {
                console.error('获取习惯打卡记录异常:', e.message);
                return [];
            }
        },
        
        async create(recordData) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/habit_records`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(recordData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建习惯打卡记录失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data;
            } catch (e) {
                console.error('创建习惯打卡记录异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/habit_records?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新习惯打卡记录失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新习惯打卡记录异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/habit_records?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除习惯打卡记录失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除习惯打卡记录异常:', e.message);
                return false;
            }
        }
    },
    
    // 备忘录相关操作
    notes: {
        async getAll(userId) {
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/notes?user_id=eq.${userId}&order=updated_at.desc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取备忘录失败');
                    return [];
                }
                
                const data = await response.json();
                return data || [];
            } catch (e) {
                console.error('获取备忘录异常:', e.message);
                return [];
            }
        },
        
        async create(noteData) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/notes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(noteData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建备忘录失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data;
            } catch (e) {
                console.error('创建备忘录异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/notes?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新备忘录失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新备忘录异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/notes?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除备忘录失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除备忘录异常:', e.message);
                return false;
            }
        }
    },
    
    // 计划相关操作
    plans: {
        async getAll(userId) {
            try {
                const response = await fetch(
                    `${SUPABASE_CONFIG.url}/rest/v1/plans?user_id=eq.${userId}&order=created_at.desc`,
                    {
                        method: 'GET',
                        headers: {
                            'apikey': SUPABASE_CONFIG.key,
                            'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                        }
                    }
                );
                
                if (!response.ok) {
                    console.error('获取计划失败');
                    return [];
                }
                
                const data = await response.json();
                return data || [];
            } catch (e) {
                console.error('获取计划异常:', e.message);
                return [];
            }
        },
        
        async create(planData) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/plans`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(planData)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('创建计划失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data;
            } catch (e) {
                console.error('创建计划异常:', e.message);
                return null;
            }
        },
        
        async update(id, updates) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/plans?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    },
                    body: JSON.stringify(updates)
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新计划失败:', errorText);
                    return null;
                }
                
                const data = await response.json();
                return data && data.length > 0 ? data[0] : null;
            } catch (e) {
                console.error('更新计划异常:', e.message);
                return null;
            }
        },
        
        async delete(id) {
            try {
                const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/plans?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': SUPABASE_CONFIG.key,
                        'Authorization': `Bearer ${SUPABASE_CONFIG.key}`
                    }
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除计划失败:', errorText);
                    return false;
                }
                
                return true;
            } catch (e) {
                console.error('删除计划异常:', e.message);
                return false;
            }
        }
    }
};
