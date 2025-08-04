/**
 * AR 민원안내 시스템 - 관리자 페이지 로직
 * 비전문가도 쉽게 JSON을 생성할 수 있도록 설계
 */

class AdminManager {
    constructor() {
        this.departments = [];
        this.officeInfo = {};
        
        this.init();
    }
    
    init() {
        console.log('🔧 관리자 시스템 초기화');
        
        // 색상 미리보기 업데이트
        this.setupColorPreview();
        
        // 자동완성 설정
        this.setupAutoComplete();
        
        // 엔터키 이벤트
        this.setupEnterKey();
        
        console.log('✅ 관리자 시스템 준비 완료');
    }
    
    /**
     * 색상 미리보기 설정
     */
    setupColorPreview() {
        const colorInput = document.getElementById('dept-color');
        const colorPreview = document.getElementById('color-preview');
        
        const updatePreview = () => {
            colorPreview.style.backgroundColor = colorInput.value;
        };
        
        colorInput.addEventListener('input', updatePreview);
        updatePreview(); // 초기 색상 설정
    }
    
    /**
     * 자동완성 설정
     */
    setupAutoComplete() {
        const deptNameInput = document.getElementById('dept-name');
        const deptButtonInput = document.getElementById('dept-button');
        
        // 부서명 입력시 버튼 텍스트 자동 생성
        deptNameInput.addEventListener('input', (e) => {
            const deptName = e.target.value;
            if (deptName && !deptButtonInput.value) {
                deptButtonInput.value = `${deptName} 안내받기`;
            }
        });
        
        // 기관명 입력시 파일명 자동 생성
        const officeNameInput = document.getElementById('office-name');
        const officeFileInput = document.getElementById('office-file');
        
        officeNameInput.addEventListener('input', (e) => {
            const officeName = e.target.value;
            if (officeName && !officeFileInput.value) {
                // 한글을 영문으로 대략적으로 변환
                const romanized = this.romanizeKorean(officeName);
                officeFileInput.value = romanized;
            }
        });
    }
    
    /**
     * 엔터키 이벤트 설정
     */
    setupEnterKey() {
        // 부서 입력 폼에서 엔터시 부서 추가
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                    e.preventDefault();
                    addDepartment();
                }
            });
        });
    }
    
    /**
     * 간단한 한글 로마자 변환
     */
    romanizeKorean(korean) {
        const romanMap = {
            '서울': 'seoul',
            '부산': 'busan',
            '대구': 'daegu',
            '인천': 'incheon',
            '광주': 'gwangju',
            '대전': 'daejeon',
            '울산': 'ulsan',
            '세종': 'sejong',
            '청주': 'cheongju',
            '수원': 'suwon',
            '성남': 'seongnam',
            '경찰서': 'police',
            '시청': 'city',
            '구청': 'office',
            '동사무소': 'dong',
            '주민센터': 'center'
        };
        
        let result = korean.toLowerCase();
        
        // 매핑된 단어들 변환
        Object.entries(romanMap).forEach(([kor, eng]) => {
            result = result.replace(new RegExp(kor, 'g'), eng);
        });
        
        // 특수문자 제거 및 공백을 언더스코어로
        result = result.replace(/[^a-zA-Z가-힣0-9\s]/g, '')
                      .replace(/\s+/g, '_')
                      .replace(/[가-힣]/g, ''); // 변환되지 않은 한글 제거
        
        return result || 'office';
    }
    
    /**
     * 부서 추가
     */
    addDepartment() {
        // 필수 입력값 검증
        const deptName = document.getElementById('dept-name').value.trim();
        const deptDescription = document.getElementById('dept-description').value.trim();
        
        if (!deptName) {
            alert('부서명을 입력해주세요.');
            document.getElementById('dept-name').focus();
            return;
        }
        
        if (!deptDescription) {
            alert('위치 설명을 입력해주세요.');
            document.getElementById('dept-description').focus();
            return;
        }
        
        // 중복 체크
        if (this.departments.some(dept => dept.name === deptName)) {
            alert('이미 등록된 부서명입니다.');
            return;
        }
        
        // 부서 객체 생성
        const department = {
            id: this.generateId(deptName),
            name: deptName,
            description: deptDescription,
            floor: parseInt(document.getElementById('dept-floor').value),
            section: document.getElementById('dept-section').value,
            buttonText: document.getElementById('dept-button').value || `${deptName} 안내받기`,
            color: document.getElementById('dept-color').value,
            services: this.parseServices(),
            workingHours: {
                weekday: document.getElementById('dept-hours-weekday').value || '09:00 - 18:00',
                weekend: document.getElementById('dept-hours-weekend').value || '휴무'
            },
            position: {
                direction: this.getDirection(),
                distance: this.getDistance(),
                landmarks: [`${deptDescription}`],
                reference: document.getElementById('dept-reference')?.value || 'entrance',
                steps: parseInt(document.getElementById('dept-steps')?.value || '10'),
                moveDirection: document.getElementById('dept-direction')?.value || 'straight',
                detailedInstructions: this.generateDetailedInstructions()
            }
        };
        
        // 부서 추가
        this.departments.push(department);
        
        console.log('✅ 부서 추가됨:', department);
        
        // UI 업데이트
        this.updateDepartmentList();
        
        // 폼 초기화
        this.clearForm(false);
        
        // 성공 메시지
        this.showMessage(`"${deptName}" 부서가 추가되었습니다.`, 'success');
    }
    
    /**
     * ID 생성 (영문, 숫자, 언더스코어만)
     */
    generateId(name) {
        return name.toLowerCase()
                  .replace(/[^a-zA-Z0-9가-힣]/g, '')
                  .replace(/[가-힣]/g, (char) => {
                      // 간단한 한글 → 영문 변환
                      const hangeul = {
                          '민원': 'civil',
                          '교통': 'traffic',
                          '수사': 'detective',
                          '경비': 'security',
                          '지역': 'community',
                          '세무': 'tax',
                          '건축': 'building',
                          '환경': 'environment'
                      };
                      
                      for (let [kor, eng] of Object.entries(hangeul)) {
                          if (name.includes(kor)) return eng;
                      }
                      return 'dept';
                  })
                  .substring(0, 20) + '_' + Date.now().toString().slice(-4);
    }
    
    /**
     * 서비스 목록 파싱
     */
    parseServices() {
        const servicesText = document.getElementById('dept-services').value;
        if (!servicesText.trim()) return [];
        
        return servicesText.split('\n')
                          .map(service => service.trim())
                          .filter(service => service.length > 0);
    }
    
    /**
     * 방향 정보 생성
     */
    getDirection() {
        const floor = document.getElementById('dept-floor').value;
        const section = document.getElementById('dept-section').value;
        
        if (floor === '1') {
            return section;
        } else {
            return `up-${section}`;
        }
    }
    
    /**
     * 거리 정보 생성
     */
    getDistance() {
        const steps = parseInt(document.getElementById('dept-steps')?.value || '10');
        
        if (steps === 0) return '바로 여기';
        if (steps <= 5) return '가까움';
        if (steps <= 15) return '보통';
        if (steps <= 30) return '멀음';
        return '매우 멀음';
    }
    
    /**
     * 상세 안내 문구 자동 생성
     */
    generateDetailedInstructions() {
        const reference = document.getElementById('dept-reference')?.value || 'entrance';
        const steps = parseInt(document.getElementById('dept-steps')?.value || '10');
        const direction = document.getElementById('dept-direction')?.value || 'straight';
        
        const referenceNames = {
            'entrance': '정문/출입구',
            'info_desk': '안내데스크',
            'elevator': '엘리베이터',
            'stairs': '계단', 
            'restroom': '화장실',
            'security': '보안데스크'
        };
        
        const directionTexts = {
            'straight': '직진하세요',
            'left': '왼쪽으로 가세요',
            'right': '오른쪽으로 가세요',
            'left-straight': '왼쪽으로 가서 직진하세요',
            'right-straight': '오른쪽으로 가서 직진하세요',
            'straight-left': '직진해서 왼쪽으로 가세요',
            'straight-right': '직진해서 오른쪽으로 가세요'
        };
        
        const refName = referenceNames[reference] || '출입구';
        const dirText = directionTexts[direction] || '직진하세요';
        const stepText = steps === 0 ? '' : ` 약 ${steps}걸음`;
        
        return `${refName}에서 ${dirText}${stepText}`;
    }
    
    /**
     * 부서 목록 UI 업데이트
     */
    updateDepartmentList() {
        const listContainer = document.getElementById('department-list');
        
        if (this.departments.length === 0) {
            listContainer.innerHTML = `
                <p style="text-align: center; color: #666; padding: 40px;">
                    아직 등록된 부서가 없습니다.<br>
                    왼쪽에서 부서 정보를 입력하고 "부서 추가" 버튼을 눌러주세요.
                </p>
            `;
            return;
        }
        
        listContainer.innerHTML = this.departments.map((dept, index) => `
            <div class="department-item">
                <div class="department-info">
                    <h4 style="color: ${dept.color}">🏢 ${dept.name}</h4>
                    <p>📍 ${dept.description}</p>
                    <p>🚶 ${dept.position.detailedInstructions || '위치 정보 없음'}</p>
                    <p>🕐 평일: ${dept.workingHours.weekday} | 주말: ${dept.workingHours.weekend}</p>
                    <p>🎯 서비스: ${dept.services.slice(0, 2).join(', ')}${dept.services.length > 2 ? '...' : ''}</p>
                </div>
                <div class="department-actions">
                    <button class="btn btn-secondary btn-small" onclick="editDepartment(${index})">✏️ 수정</button>
                    <button class="btn btn-danger btn-small" onclick="deleteDepartment(${index})">🗑️ 삭제</button>
                </div>
            </div>
        `).join('');
    }
    
    /**
     * 부서 삭제
     */
    deleteDepartment(index) {
        const department = this.departments[index];
        
        if (confirm(`"${department.name}" 부서를 삭제하시겠습니까?`)) {
            this.departments.splice(index, 1);
            this.updateDepartmentList();
            this.showMessage(`"${department.name}" 부서가 삭제되었습니다.`, 'success');
        }
    }
    
    /**
     * 부서 수정
     */
    editDepartment(index) {
        const department = this.departments[index];
        
        // 폼에 기존 데이터 채우기
        document.getElementById('dept-name').value = department.name;
        document.getElementById('dept-description').value = department.description;
        document.getElementById('dept-button').value = department.buttonText;
        document.getElementById('dept-floor').value = department.floor;
        document.getElementById('dept-section').value = department.section;
        document.getElementById('dept-color').value = department.color;
        document.getElementById('dept-services').value = department.services.join('\n');
        document.getElementById('dept-hours-weekday').value = department.workingHours.weekday;
        document.getElementById('dept-hours-weekend').value = department.workingHours.weekend;
        
        // 새로 추가된 필드들
        if (document.getElementById('dept-reference') && department.position) {
            document.getElementById('dept-reference').value = department.position.reference || 'entrance';
        }
        if (document.getElementById('dept-steps') && department.position) {
            document.getElementById('dept-steps').value = department.position.steps || '10';
        }
        if (document.getElementById('dept-direction') && department.position) {
            document.getElementById('dept-direction').value = department.position.moveDirection || 'straight';
        }
        
        // 색상 미리보기 업데이트
        document.getElementById('color-preview').style.backgroundColor = department.color;
        
        // 기존 부서 삭제
        this.departments.splice(index, 1);
        this.updateDepartmentList();
        
        this.showMessage(`"${department.name}" 부서 정보를 수정모드로 불러왔습니다.`, 'info');
    }
    
    /**
     * JSON 생성
     */
    generateJSON() {
        // 기관 정보 수집
        this.officeInfo = {
            office: document.getElementById('office-name').value.trim(),
            description: `${document.getElementById('office-name').value.trim()} 민원 안내 시스템`,
            version: '1.0.0',
            departments: this.departments,
            markers: {
                main: {
                    id: 'entrance_tag_marker',
                    name: '출입증 태그기 마커',
                    type: 'hiro',
                    position: '본관 1층 입구',
                    departments: this.departments.map(dept => dept.id)
                }
            },
            building_info: {
                name: document.getElementById('office-name').value.trim(),
                address: document.getElementById('office-address').value.trim(),
                phone: document.getElementById('office-phone').value.trim(),
                parking: '정문 앞 주차장 이용 가능',
                accessibility: '휠체어 접근 가능'
            },
            emergency: {
                fire: '119',
                police: '112',
                main_desk: document.getElementById('office-phone').value.trim() || '대표번호'
            }
        };
        
        // 유효성 검사
        if (!this.officeInfo.office) {
            alert('기관명을 입력해주세요.');
            return;
        }
        
        if (this.departments.length === 0) {
            alert('최소 1개 이상의 부서를 추가해주세요.');
            return;
        }
        
        // JSON 생성 및 표시
        const jsonString = JSON.stringify(this.officeInfo, null, 2);
        document.getElementById('json-output').textContent = jsonString;
        
        // 복사 버튼 활성화
        document.getElementById('copy-btn').disabled = false;
        
        // 성공 메시지
        this.showSuccessMessage();
        
        console.log('✅ JSON 생성 완료:', this.officeInfo);
    }
    
    /**
     * JSON 복사
     */
    copyJSON() {
        const jsonOutput = document.getElementById('json-output');
        
        if (!jsonOutput.textContent || jsonOutput.textContent.includes('여기에 생성된')) {
            alert('먼저 "JSON 생성" 버튼을 눌러주세요.');
            return;
        }
        
        // 클립보드에 복사
        navigator.clipboard.writeText(jsonOutput.textContent).then(() => {
            this.showMessage('JSON 데이터가 클립보드에 복사되었습니다!', 'success');
            
            // 파일명 안내
            const fileName = document.getElementById('office-file').value || 'office';
            this.showMessage(`data/${fileName}.json 파일로 저장하세요.`, 'info');
            
        }).catch(() => {
            // 복사 실패시 수동 선택
            jsonOutput.select();
            this.showMessage('Ctrl+C로 복사해주세요.', 'info');
        });
    }
    
    /**
     * 입력 폼 초기화
     */
    clearForm(showMessage = true) {
        const inputs = ['dept-name', 'dept-description', 'dept-button', 'dept-services', 
                       'dept-hours-weekday', 'dept-hours-weekend'];
        
        inputs.forEach(id => {
            document.getElementById(id).value = '';
        });
        
        // 기본값 설정
        document.getElementById('dept-floor').value = '1';
        document.getElementById('dept-section').value = 'left';
        document.getElementById('dept-color').value = '#007AFF';
        document.getElementById('color-preview').style.backgroundColor = '#007AFF';
        
        // 새로 추가된 필드들 초기화
        if (document.getElementById('dept-reference')) {
            document.getElementById('dept-reference').value = 'entrance';
        }
        if (document.getElementById('dept-steps')) {
            document.getElementById('dept-steps').value = '10';
        }
        if (document.getElementById('dept-direction')) {
            document.getElementById('dept-direction').value = 'straight';
        }
        
        if (showMessage) {
            this.showMessage('입력 폼이 초기화되었습니다.', 'info');
        }
    }
    
    /**
     * 전체 초기화
     */
    clearAll() {
        if (confirm('모든 데이터를 삭제하시겠습니까? (되돌릴 수 없습니다)')) {
            this.departments = [];
            this.officeInfo = {};
            
            // 모든 입력 초기화
            document.querySelectorAll('input, select, textarea').forEach(input => {
                input.value = '';
            });
            
            // 기본값 재설정
            document.getElementById('dept-floor').value = '1';
            document.getElementById('dept-section').value = 'left';
            document.getElementById('dept-color').value = '#007AFF';
            
            // UI 업데이트
            this.updateDepartmentList();
            document.getElementById('json-output').textContent = 
                '여기에 생성된 JSON 데이터가 표시됩니다.\n위에서 기관 정보와 부서들을 입력하고 "JSON 생성" 버튼을 눌러주세요.';
            
            document.getElementById('copy-btn').disabled = true;
            
            this.showMessage('모든 데이터가 초기화되었습니다.', 'success');
        }
    }
    
    /**
     * 메시지 표시
     */
    showMessage(message, type = 'info') {
        // 간단한 토스트 메시지 (실제로는 더 예쁘게 만들 수 있음)
        const alertType = {
            'success': 'success',
            'info': 'info',
            'error': 'error'
        }[type] || 'info';
        
        console.log(`${type.toUpperCase()}: ${message}`);
        
        // 임시로 alert 사용 (나중에 toast로 개선 가능)
        if (type === 'error') {
            alert('❌ ' + message);
        }
    }
    
    /**
     * 성공 메시지 표시
     */
    showSuccessMessage() {
        const successMsg = document.getElementById('success-message');
        successMsg.style.display = 'block';
        
        setTimeout(() => {
            successMsg.style.display = 'none';
        }, 3000);
    }
}

// 전역 함수들 (HTML에서 호출)
let adminManager;

function addDepartment() {
    adminManager.addDepartment();
}

function deleteDepartment(index) {
    adminManager.deleteDepartment(index);
}

function editDepartment(index) {
    adminManager.editDepartment(index);
}

function generateJSON() {
    adminManager.generateJSON();
}

function copyJSON() {
    adminManager.copyJSON();
}

function clearForm() {
    adminManager.clearForm();
}

function clearAll() {
    adminManager.clearAll();
}

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔧 관리자 페이지 로드 완료');
    adminManager = new AdminManager();
});