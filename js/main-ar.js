/**
 * AR 민원안내 시스템 - 메인 AR 로직
 * 확장 가능한 다중 마커 시스템으로 설계
 */

class ARGuideSystem {
    constructor() {
        this.currentOffice = null;
        this.departmentData = null;
        this.markerDetected = false;
        this.selectedDepartment = null;
        
        // UI 요소들
        this.elements = {
            loading: document.getElementById('loading'),
            instructionText: document.getElementById('instruction-text'),
            markerDetected: document.getElementById('marker-detected'),
            departmentList: document.getElementById('department-list'),
            departmentButtons: document.getElementById('department-buttons')
        };
        
        this.init();
    }
    
    async init() {
        console.log('🚀 AR Guide System 초기화 시작');
        
        // URL에서 기관 정보 가져오기
        this.currentOffice = this.getOfficeFromURL();
        
        // 부서 데이터 로드
        await this.loadDepartmentData();
        
        // AR 이벤트 설정
        this.setupAREvents();
        
        // UI 이벤트 설정
        this.setupUIEvents();
        
        console.log('✅ 초기화 완료');
    }
    
    /**
     * URL에서 기관 정보 추출
     * 예: ar-guide.kr/?office=cheongju
     */
    getOfficeFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const office = urlParams.get('office') || 'cheongju'; // 기본값: 청주
        console.log(`🏢 기관: ${office}`);
        return office;
    }
    
    /**
     * 부서 데이터 로드
     */
    async loadDepartmentData() {
        try {
            console.log(`📄 데이터 로딩: data/${this.currentOffice}.json`);
            const response = await fetch(`data/${this.currentOffice}.json`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.departmentData = await response.json();
            console.log('✅ 부서 데이터 로드 완료:', this.departmentData);
            
            this.updateInstructionText();
            
        } catch (error) {
            console.error('❌ 데이터 로드 실패:', error);
            this.elements.instructionText.textContent = 
                '데이터 로드에 실패했습니다. 네트워크를 확인해주세요.';
        }
    }
    
    /**
     * AR 이벤트 설정
     */
    setupAREvents() {
        const marker = document.querySelector('#main-marker');
        
        // 마커 감지됨
        marker.addEventListener('markerFound', () => {
            console.log('🎯 마커 감지됨');
            this.markerDetected = true;
            this.onMarkerFound();
        });
        
        // 마커 잃어버림
        marker.addEventListener('markerLost', () => {
            console.log('❌ 마커 잃어버림');
            this.markerDetected = false;
            this.onMarkerLost();
        });
        
        // AR 장면 로드 완료
        const scene = document.querySelector('a-scene');
        scene.addEventListener('loaded', () => {
            console.log('🎬 AR 장면 로드 완료');
            this.hideLoading();
        });
    }
    
    /**
     * UI 이벤트 설정
     */
    setupUIEvents() {
        // 부서 버튼 클릭 이벤트는 동적으로 생성될 때 추가
    }
    
    /**
     * 마커 발견시 처리
     */
    onMarkerFound() {
        this.elements.markerDetected.style.display = 'block';
        this.showDepartmentList();
        this.createDirectionArrows();
        
        // 3초 후 마커 감지 메시지 숨김
        setTimeout(() => {
            this.elements.markerDetected.style.display = 'none';
        }, 3000);
    }
    
    /**
     * 마커 잃어버림시 처리
     */
    onMarkerLost() {
        this.elements.markerDetected.style.display = 'none';
        this.hideDepartmentList();
    }
    
    /**
     * 부서 목록 표시
     */
    showDepartmentList() {
        if (!this.departmentData) return;
        
        // 부서 버튼들 생성
        this.elements.departmentButtons.innerHTML = '';
        
        this.departmentData.departments.forEach((dept, index) => {
            const button = document.createElement('button');
            button.className = 'department-button';
            button.textContent = `${dept.buttonText || dept.name}`;
            button.style.backgroundColor = dept.color || '#007AFF';
            
            button.addEventListener('click', () => {
                this.selectDepartment(dept, index);
            });
            
            this.elements.departmentButtons.appendChild(button);
        });
        
        this.elements.departmentList.style.display = 'block';
    }
    
    /**
     * 부서 목록 숨김
     */
    hideDepartmentList() {
        this.elements.departmentList.style.display = 'none';
    }
    
    /**
     * 부서 선택 처리
     */
    selectDepartment(department, index) {
        console.log(`🎯 부서 선택: ${department.name}`);
        this.selectedDepartment = department;
        
        // 선택된 부서 강조
        this.highlightSelectedDepartment(index);
        
        // AR에서 해당 부서 방향 강조
        this.highlightDepartmentDirection(index);
        
        // 안내 텍스트 업데이트
        this.elements.instructionText.innerHTML = 
            `📍 <strong>${department.name}</strong><br>${department.description}`;
    }
    
    /**
     * 선택된 부서 버튼 강조
     */
    highlightSelectedDepartment(selectedIndex) {
        const buttons = this.elements.departmentButtons.querySelectorAll('.department-button');
        buttons.forEach((button, index) => {
            if (index === selectedIndex) {
                button.style.backgroundColor = '#FF6B35';
                button.style.transform = 'scale(1.05)';
            } else {
                button.style.backgroundColor = '#007AFF';
                button.style.transform = 'scale(1)';
            }
        });
    }
    
    /**
     * AR 공간에 방향 화살표 생성
     */
    createDirectionArrows() {
        if (!this.departmentData) return;
        
        const directionGroup = document.querySelector('#direction-group');
        directionGroup.innerHTML = ''; // 기존 화살표 제거
        
        this.departmentData.departments.forEach((dept, index) => {
            this.createSingleArrow(dept, index, directionGroup);
        });
    }
    
    /**
     * 개별 화살표 생성
     */
    createSingleArrow(department, index, parent) {
        // 화살표 그룹 생성
        const arrowGroup = document.createElement('a-entity');
        arrowGroup.setAttribute('id', `arrow-${index}`);
        
        // 부서별 위치 계산 (원형 배치)
        const angle = (index * 60) - 30; // -30, 30, 90, 150, 210, 270도
        const radius = 2;
        const x = Math.sin(angle * Math.PI / 180) * radius;
        const z = Math.cos(angle * Math.PI / 180) * radius;
        
        // 화살표 (원뿔 모양)
        const arrow = document.createElement('a-cone');
        arrow.setAttribute('position', `${x} 0.8 ${z}`);
        arrow.setAttribute('rotation', `0 ${-angle} 0`);
        arrow.setAttribute('radius-bottom', '0.1');
        arrow.setAttribute('radius-top', '0');
        arrow.setAttribute('height', '0.3');
        arrow.setAttribute('color', department.color || '#FF6B35');
        arrow.setAttribute('animation', 
            'property: position; to: ' + x + ' 1.2 ' + z + '; ' +
            'direction: alternate; loop: true; dur: 2000'
        );
        
        // 부서명 텍스트
        const text = document.createElement('a-text');
        text.setAttribute('value', department.name);
        text.setAttribute('position', `${x} 0.3 ${z}`);
        text.setAttribute('align', 'center');
        text.setAttribute('color', department.color || '#FF6B35');
        text.setAttribute('scale', '0.8 0.8 0.8');
        
        // 설명 텍스트 (작게)
        const description = document.createElement('a-text');
        description.setAttribute('value', department.description || '');
        description.setAttribute('position', `${x} 0.1 ${z}`);
        description.setAttribute('align', 'center');
        description.setAttribute('color', '#666666');
        description.setAttribute('scale', '0.5 0.5 0.5');
        
        arrowGroup.appendChild(arrow);
        arrowGroup.appendChild(text);
        arrowGroup.appendChild(description);
        parent.appendChild(arrowGroup);
    }
    
    /**
     * 선택된 부서 방향 강조
     */
    highlightDepartmentDirection(selectedIndex) {
        this.departmentData.departments.forEach((dept, index) => {
            const arrowGroup = document.querySelector(`#arrow-${index}`);
            if (!arrowGroup) return;
            
            if (index === selectedIndex) {
                // 선택된 화살표 강조
                arrowGroup.setAttribute('scale', '1.5 1.5 1.5');
                const arrow = arrowGroup.querySelector('a-cone');
                arrow.setAttribute('animation', 
                    'property: rotation; to: 0 360 0; loop: true; dur: 1000'
                );
            } else {
                // 다른 화살표들 흐리게
                arrowGroup.setAttribute('scale', '0.7 0.7 0.7');
                arrowGroup.setAttribute('opacity', '0.5');
            }
        });
    }
    
    /**
     * 안내 텍스트 업데이트
     */
    updateInstructionText() {
        if (this.departmentData) {
            this.elements.instructionText.innerHTML = 
                `📍 <strong>${this.departmentData.office}</strong><br>출입증 태그기에 카메라를 비춰주세요`;
        }
    }
    
    /**
     * 로딩 화면 숨김
     */
    hideLoading() {
        setTimeout(() => {
            this.elements.loading.style.display = 'none';
        }, 1000);
    }
}

// AR 시스템 초기화
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎬 DOM 로드 완료, AR 시스템 시작');
    new ARGuideSystem();
});

// 개발용 디버그 함수들
window.ARDebug = {
    simulateMarkerFound: () => {
        document.querySelector('#main-marker').emit('markerFound');
    },
    simulateMarkerLost: () => {
        document.querySelector('#main-marker').emit('markerLost');
    }
};