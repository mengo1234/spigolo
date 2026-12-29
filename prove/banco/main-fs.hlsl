// INITIAL HLSL BEGIN

#pragma warning( disable: 3081 3556 3557 3571 )
struct _sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct rm__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct std__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct std_rm__sIncidentLight_0
{
    float3 _ucolor;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct std_fp__sIncidentLight_0
{
    float3 _ucolor;
    float pad_0;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sIncidentLight_0
{
    float3 _ucolor;
    float pad_1;
    float3 _udirection;
    bool _uvisible;
};
#pragma pack_matrix(column_major)
struct _sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(row_major)
struct rm__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(column_major)
struct std__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(row_major)
struct std_rm__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float3 _udirectSpecular;
    float3 _uindirectDiffuse;
    float3 _uindirectSpecular;
};
#pragma pack_matrix(column_major)
struct std_fp__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float pad_2;
    float3 _udirectSpecular;
    float pad_3;
    float3 _uindirectDiffuse;
    float pad_4;
    float3 _uindirectSpecular;
    float pad_5;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sReflectedLight_0
{
    float3 _udirectDiffuse;
    float pad_6;
    float3 _udirectSpecular;
    float pad_7;
    float3 _uindirectDiffuse;
    float pad_8;
    float3 _uindirectSpecular;
    float pad_9;
};
#pragma pack_matrix(column_major)
struct _sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(row_major)
struct rm__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(column_major)
struct std__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(row_major)
struct std_rm__sDirectionalLight_0
{
    float3 _udirection;
    float3 _ucolor;
};
#pragma pack_matrix(column_major)
struct std_fp__sDirectionalLight_0
{
    float3 _udirection;
    float pad_10;
    float3 _ucolor;
    float pad_11;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLight_0
{
    float3 _udirection;
    float pad_12;
    float3 _ucolor;
    float pad_13;
};
#pragma pack_matrix(column_major)
struct _sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(row_major)
struct rm__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(column_major)
struct std__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(row_major)
struct std_rm__sHemisphereLight_0
{
    float3 _udirection;
    float3 _uskyColor;
    float3 _ugroundColor;
};
#pragma pack_matrix(column_major)
struct std_fp__sHemisphereLight_0
{
    float3 _udirection;
    float pad_14;
    float3 _uskyColor;
    float pad_15;
    float3 _ugroundColor;
    float pad_16;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sHemisphereLight_0
{
    float3 _udirection;
    float pad_17;
    float3 _uskyColor;
    float pad_18;
    float3 _ugroundColor;
    float pad_19;
};
#pragma pack_matrix(column_major)
struct _sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(row_major)
struct rm__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(column_major)
struct std__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(row_major)
struct std_rm__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float3 _udiffuseContribution;
    float3 _uspecularColor;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float2 _udfg;
    float3 _umultiScatteringCompensation;
};
#pragma pack_matrix(column_major)
struct std_fp__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float pad_20;
    float3 _udiffuseContribution;
    float pad_21;
    float3 _uspecularColor;
    float pad_22;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float pad_23;
    float2 _udfg;
    float pad_24;
    float pad_25;
    float3 _umultiScatteringCompensation;
    float pad_26;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sPhysicalMaterial_0
{
    float3 _udiffuseColor;
    float pad_27;
    float3 _udiffuseContribution;
    float pad_28;
    float3 _uspecularColor;
    float pad_29;
    float3 _uspecularColorBlended;
    float _uroughness;
    float _umetalness;
    float _uspecularF90;
    float _udispersion;
    float pad_30;
    float2 _udfg;
    float pad_31;
    float pad_32;
    float3 _umultiScatteringCompensation;
    float pad_33;
};
#pragma pack_matrix(column_major)
struct _sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(row_major)
struct rm__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(column_major)
struct std__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(row_major)
struct std_rm__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
};
#pragma pack_matrix(column_major)
struct std_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_34;
    float pad_35;
};
#pragma pack_matrix(row_major)
struct std_rm_fp__sDirectionalLightShadow_0
{
    float _ushadowIntensity;
    float _ushadowBias;
    float _ushadowNormalBias;
    float _ushadowRadius;
    float2 _ushadowMapSize;
    float pad_36;
    float pad_37;
};
#pragma pack_matrix(column_major)
float float_ctor(bool x0)
{
    return float(x0);
}
float float_ctor_int(int x0)
{
    return float(x0);
}
float2 vec2_ctor(float x0, float x1)
{
    return float2(x0, x1);
}
float3 vec3_ctor(bool3 x0)
{
    return float3(x0);
}
float3 vec3_ctor(float x0)
{
    return float3(x0, x0, x0);
}
float3 vec3_ctor(float x0, float x1, float x2)
{
    return float3(x0, x1, x2);
}
float3 vec3_ctor(float x0, float2 x1)
{
    return float3(x0, x1);
}
float3 vec3_ctor(float2 x0, float x1)
{
    return float3(x0, x1);
}
float3 vec3_ctor(float3 x0)
{
    return float3(x0);
}
float3x3 mat3_ctor(float3 x0, float3 x1, float3 x2)
{
    return float3x3(x0, x1, x2);
}
float3x3 mat3_ctor(float4x4 x0)
{
    return float3x3(x0[0][0], x0[0][1], x0[0][2], x0[1][0], x0[1][1], x0[1][2], x0[2][0], x0[2][1], x0[2][2]);
}
float4 vec4_ctor(float3 x0, float x1)
{
    return float4(x0, x1);
}
int int_ctor(float x0)
{
    return int(x0);
}
int2 ivec2_ctor_int_int(int x0, int x1)
{
    return int2(x0, x1);
}
int4 ivec4_ctor_float4(float4 x0)
{
    return int4(x0);
}
// Uniforms

uniform float4x4 _uviewMatrix : register(c0);
uniform float3 _ucameraPosition : register(c4);
uniform bool _uisOrthographic : register(c5);
uniform float _utoneMappingExposure : register(c6);
uniform float4 _uuPresa : register(c7);
uniform float2 _uuSchermo : register(c8);
uniform float _uuScarto : register(c9);
uniform float _uuLineare : register(c10);
uniform float3 _udiffuse : register(c11);
uniform float3 _uemissive : register(c12);
uniform float _uopacity : register(c13);
uniform float _uuPassoStampa : register(c14);
uniform float _uenvMapIntensity : register(c15);
uniform float3x3 _uenvMapRotation : register(c16);
uniform float3 _ufogColor : register(c19);
uniform float _uuInsieme : register(c20);
uniform float3 _uuRay : register(c21);
uniform float3 _uuRimbalzo : register(c22);
uniform float3 _uuCubo[6] : register(c23);
uniform float4 _uuAria : register(c29);
uniform float4 _uuPiani : register(c30);
uniform float4 _uuMontiDove : register(c31);
uniform float4 _uuSuoloDove : register(c32);
uniform float4 _uuGiorno : register(c33);
uniform float4 _uuCase[4] : register(c34);
uniform float4 _uuLumi[8] : register(c38);
uniform float4 _uuLumiC[8] : register(c46);
uniform float3 _uuMateria : register(c54);
uniform float4 _uuFresca : register(c55);
uniform float4 _uuSpoglie[6] : register(c56);
uniform float4 _uuOrmeDove : register(c62);
uniform float3 _uuSoleV : register(c63);
uniform float2 _uuSoleA : register(c64);
uniform float _uuFine : register(c65);
uniform float4 _uuNubiDove : register(c66);
uniform float4 _uuNubiQ : register(c67);
uniform float _ufogDensity : register(c68);
uniform bool _ureceiveShadow : register(c69);
uniform float3 _uambientLightColor : register(c70);
uniform _sDirectionalLight_0 _udirectionalLights[2] : register(c71);
uniform _sHemisphereLight_0 _uhemisphereLights[1] : register(c75);
uniform _sDirectionalLightShadow_0 _udirectionalLightShadows[2] : register(c78);
uniform float _useraLume : register(c82);
static const uint _uossaT = 0;
static const uint _utinteT = 1;
static const uint _uscritte = 2;
static const uint _uuMonti = 3;
static const uint _uuSuolo = 4;
static const uint _uuPolvere = 5;
static const uint _uuOrme = 6;
static const uint _uuCieloT = 7;
static const uint _uuNubi = 8;
static const uint _udfgLUT = 9;
uniform Texture2D<float4> textures2D[10] : register(t0);
uniform SamplerState samplers2D[10] : register(s0);
static const uint _uenvMap = 10;
static const uint textureIndexOffsetCube = 10;
static const uint samplerIndexOffsetCube = 10;
uniform TextureCube<float4> texturesCube[1] : register(t10);
uniform SamplerState samplersCube[1] : register(s10);
static const uint _urilievo = 11;
static const uint _umasch = 12;
static const uint _upelli = 13;
static const uint textureIndexOffset2DArray = 11;
static const uint samplerIndexOffset2DArray = 11;
uniform Texture2DArray<float4> textures2DArray[3] : register(t11);
uniform SamplerState samplers2DArray[3] : register(s11);
static const uint _udirectionalShadowMap[2] = {14, 15};
static const uint textureIndexOffset2D_comparison = 14;
static const uint samplerIndexOffset2D_comparison = 14;
uniform Texture2D textures2D_comparison[2] : register(t14);
uniform SamplerComparisonState samplers2D_comparison[2] : register(s14);
#define ANGLE_USES_DISCARD_REWRITING
#ifdef ANGLE_ENABLE_LOOP_FLATTEN
#define LOOP [loop]
#define FLATTEN [flatten]
#else
#define LOOP
#define FLATTEN
#endif
// Varyings
static  float3 _uvViewPosition = {0, 0, 0};
static  float2 _uvUvp = {0, 0};
static  float3 _uvRest = {0, 0, 0};
static  float _uvCav = {0};
static nointerpolation float4 _uvChi = {0, 0, 0, 0};
static nointerpolation float _uvDis = {0};
static nointerpolation float _uvVia = {0};
static nointerpolation float4 _uvCopre = {0, 0, 0, 0};
static nointerpolation float _uvPortato = {0};
static nointerpolation float _uvBianca = {0};
static  float _uvFogDepth = {0};
static  float3 _uvFoschiaDir = {0, 0, 0};
static  float3 _uvNormal = {0, 0, 0};
static  float4 _uvDirectionalShadowCoord[2] = {0, 0, 0, 0, 0, 0, 0, 0};

static float4 out_pc_fragColor = {0, 0, 0, 0};
static float4 gl_FragCoord = float4(0, 0, 0, 0);
static bool gl_FrontFacing = false;

cbuffer DriverConstants : register(b1)
{
    float4 dx_ViewCoords : packoffset(c1);
    float2 dx_FragCoordOffset : packoffset(c3);
    float3 dx_DepthFront : packoffset(c2);
    float2 dx_ViewScale : packoffset(c3.z);
    uint dx_Misc : packoffset(c2.w);
    struct SamplerMetadata
    {
        int baseLevel;
        int wrapModes;
        int2 padding;
        int4 intBorderColor;
    };
    SamplerMetadata samplerMetadata[16] : packoffset(c4);
};

float4 gl_texture2D(uint samplerIndex, float2 t, float bias)
{
    return textures2D[samplerIndex].SampleBias(samplers2D[samplerIndex], float2(t.x, t.y), bias);
}

float4 gl_texture2DLod(uint samplerIndex, float2 t, float lod)
{
    return textures2D[samplerIndex].SampleLevel(samplers2D[samplerIndex], float2(t.x, t.y), lod);
}

float4 gl_texture2DFetch(uint samplerIndex, int2 t, int mip)
{
    return textures2D[samplerIndex].Load(int3(t.x, t.y, mip));
}

float4 gl_texture2DGrad(uint samplerIndex, float2 t, float2 ddx, float2 ddy)
{
    return textures2D[samplerIndex].SampleGrad(samplers2D[samplerIndex], float2(t.x, t.y), ddx, ddy);
}

float4 gl_textureCubeLod(uint samplerIndex, float3 t, float lod)
{
    const uint textureIndex = samplerIndex - textureIndexOffsetCube;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffsetCube;
    return texturesCube[textureIndex].SampleLevel(samplersCube[samplerArrayIndex], float3(t.x, t.y, t.z), lod);
}

float4 gl_texture2DArray(uint samplerIndex, float3 t)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].Sample(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z));
}

float4 gl_texture2DArray(uint samplerIndex, float3 t, float bias)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].SampleBias(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), bias);
}

float4 gl_texture2DArrayGrad(uint samplerIndex, float3 t, float2 ddx, float2 ddy)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2DArray;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2DArray;
    return textures2DArray[textureIndex].SampleGrad(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), ddx, ddy);
}

float gl_texture2D_comparisonLod(uint samplerIndex, float3 t, float lod)
{
    const uint textureIndex = samplerIndex - textureIndexOffset2D_comparison;
    const uint samplerArrayIndex = samplerIndex - samplerIndexOffset2D_comparison;
    return textures2D_comparison[textureIndex].SampleCmp(samplers2D_comparison[samplerArrayIndex], float2(t.x, t.y), t.z);
}

#define GL_USES_FRAG_COORD
#define GL_USES_FRONT_FACING
float atan_emu(float y, float x)
{
    if(x == 0 && y == 0) x = 1;
    return atan2(y, x);
}


float mod_emu(float x, float y)
{
    return x - y * floor(x / y);
}


;
;
;
;
;
;
static float sc99 = {0};
static float sc9a = {0};
static float sc9b = {0};
static float sc9c = {0};
static float sc9d = {0};
static float3 sc9e = {0, 0, 0};
static float sc9f = {0};
static float sca0 = {0.0};
static float3 sfea = {0, 0, 0};
static float sfeb = {0.0};
static float sfec = {0};
static float sfed = {1.0};
static float s1021 = {1.0};
static float s1022 = {1.0};
static float s105e = {0.0};
float3 f_NeutralToneMapping(in float3 sbd9)
{
(sbd9 *= _utoneMappingExposure);
float sbdc = min(sbd9.x, min(sbd9.y, sbd9.z));
float s1344 = {0};
if ((sbdc < 0.0799999982))
{
(s1344 = (sbdc - ((6.25 * sbdc) * sbdc)));
}
else
{
(s1344 = 0.0399999991);
}
float sbdd = s1344;
(sbd9 -= sbdd);
float sbde = max(sbd9.x, max(sbd9.y, sbd9.z));
if ((sbde < 0.75999999))
{
return sbd9;
}
float sbdf = {0.24000001};
float sbe0 = (1.0 - ((sbdf * sbdf) / ((sbde + sbdf) - 0.75999999)));
(sbd9 *= (sbe0 / sbde));
float sbe1 = (1.0 - (1.0 / ((0.150000006 * (sbde - sbe0)) + 1.0)));
return lerp(sbd9, vec3_ctor(sbe0), sbe1);
}
float4 f_texture2D(const uint sbe6, in float2 sbe7)
{
return gl_texture2D(sbe6, sbe7, _uuScarto);
}
float3 f_curva_(in float3 sbed)
{
float3 sbf5 = (1.0 - smoothstep(0.0, 0.200000003, sbed));
float3 sbf6 = step(0.536000013, sbed);
float3 sbf7 = ((1.0 - sbf5) - sbf6);
return ((((0.200000003 * pow((max(sbed, 0.0) / 0.200000003), float3(1.15999997, 1.15999997, 1.15999997))) * sbf5) + (sbed * sbf7)) + ((1.0 - (0.463999987 * exp((-2.15517259 * (sbed - 0.536000013))))) * sbf6));
}
float3 f_CustomToneMapping(in float3 sbf9)
{
if ((_uuPresa.x < 0.5))
{
float3 sbfa = f_NeutralToneMapping(sbf9);
float sbfb = dot(sbfa, float3(0.212599993, 0.715200007, 0.0722000003));
(sbfa = max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(sbfb), sbfa, 1.09000003)));
(sbfa = lerp(sbfa, ((sbfa * sbfa) * (3.0 - (2.0 * sbfa))), 0.270000011));
return (sbfa * lerp(float3(0.954999983, 0.99000001, 1.05499995), float3(1.07200003, 1.00800002, 0.917999983), smoothstep(0.140000001, 0.720000029, sbfb)));
}
float3 sbfc = (sbf9 * _utoneMappingExposure);
float2 sbfd = ((gl_FragCoord.xy / _uuSchermo) - 0.5);
(sbfc *= (1.0 - ((_uuPresa.y * smoothstep(0.100000001, 0.600000024, (dot(sbfd, sbfd) * 1.14999998))) * 0.620000005)));
float sbfe = dot(sbfc, float3(0.212599993, 0.715200007, 0.0722000003));
float sbff = f_curva_(vec3_ctor(sbfe)).x;
float3 sc00 = lerp(f_curva_(sbfc), min(float3(1.0, 1.0, 1.0), (sbfc * (sbff / max(sbfe, 9.99999975e-05)))), 0.349999994);
float sc01 = dot(sc00, float3(0.212599993, 0.715200007, 0.0722000003));
(sc00 = max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(sc01), sc00, _uuPresa.w)));
(sc00 *= lerp(float3(0.985000014, 0.996999979, 1.01999998), float3(1.01199996, 1.00199997, 0.981999993), smoothstep(0.119999997, 0.699999988, sc01)));
float sc02 = (frac((52.9829178 * frac(dot((gl_FragCoord.xy + (floor((frac((_uuPresa.z * 64.0)) * 64.0)) * 5.58799982)), float2(0.0671105608, 0.00583714992))))) - 0.5);
return max(float3(0.0, 0.0, 0.0), (sc00 + (((sc02 * floor(_uuPresa.z)) * 0.00109999999) * (1.20000005 - sc01))));
}
float3 f_toneMapping(in float3 sc04)
{
return f_CustomToneMapping(sc04);
}
float4 f_sRGBTransferOETF_float4(in float4 sc0b)
{
return vec4_ctor(lerp(((pow(sc0b.xyz, float3(0.416660011, 0.416660011, 0.416660011)) * 1.05499995) - float3(0.0549999997, 0.0549999997, 0.0549999997)), (sc0b.xyz * 12.9200001), vec3_ctor((sc0b.xyz <= float3(0.00313080009, 0.00313080009, 0.00313080009)))), sc0b.w);
}
float4 f_linearToOutputTexel_float4(in float4 sc0d)
{
return f_sRGBTransferOETF_float4(vec4_ctor(mul(transpose(float3x3(1.0, 0.0, -0.0, -0.0, 1.0, -0.0, -0.0, 0.0, 1.0)), sc0d.xyz), sc0d.w));
}
float f_pow2(const float sc18)
{
return (sc18 * sc18);
}
float f_pow4(const float sc1e)
{
float sc1f = (sc1e * sc1e);
return (sc1f * sc1f);
}
float3 f_transformNormalByInverseViewMatrix(in float3 sc33, in float4x4 sc34)
{
return normalize(mul(vec4_ctor(sc33, 0.0), transpose(sc34)).xyz);
}
float3 f_transformDirectionByInverseViewMatrix(in float3 sc36, in float4x4 sc37)
{
return normalize(mul(vec4_ctor(sc36, 0.0), transpose(sc37)).xyz);
}
float3 f_BRDF_Lambert(const float3 sc3f)
{
return (0.318309873 * sc3f);
}
float3 f_F_Schlick(const float3 sc41, const float sc42, const float sc43)
{
float sc44 = exp2((((-5.55472994 * sc43) - 6.98316002) * sc43));
return ((sc41 * (1.0 - sc44)) + (sc42 * sc44));
}
float f_cresta(in float sc4b)
{
float sc4c = (0.5 - (0.5 * cos((6.28318024 * (sc4b + (0.0549999997 * sin((6.28318024 * sc4b))))))));
return (((sc4c * sc4c) * (1.45000005 - (0.449999988 * sc4c))) - 0.360000014);
}
float f_storto(in float3 sc4e)
{
return ((0.5 * sin((((sc4e.x * 31.0) + (sc4e.y * 19.0)) + 1.0))) + (0.5 * sin((((sc4e.y * 43.0) - (sc4e.z * 37.0)) + (sc4e.x * 11.0)))));
}
float f_pSnodo(in float3 sc50, in float3 sc51, in float3 sc52, in float3 sc53, in float sc54, in float sc55, in float sc56)
{
float3 sc57 = (sc50 - sc51);
float sc58 = dot(sc57, sc52);
bool s1345 = (sc54 < 0.0599999987);
if ((!s1345))
{
(s1345 = (abs(sc58) > (sc55 * 3.20000005)));
}
if (s1345)
{
return 0.0;
}
float sc59 = dot(normalize(((sc57 - (sc52 * sc58)) + 9.99999975e-06)), sc53);
float sc5a = smoothstep(0.100000001, 1.5, sc54);
float sc5b = ((1.0 - sc59) * sc55);
float sc5c = (length(vec2_ctor(sc58, sc5b)) / sc55);
float sc5d = f_storto(sc50);
if ((sc55 > 0.0700000003))
{
float sc5e = (sc57.x / sc55);
float sc5f = (sc58 / (sc55 * sc56));
float sc60 = (1.0 - smoothstep(0.0, 0.720000029, abs((((sc5f + 0.670000017) + (0.289999992 * sc5e)) + (0.129999995 * sc5d)))));
float sc61 = (1.0 - smoothstep(0.0, 0.779999971, abs((((sc5f - 0.5) - (0.180000007 * sc5e)) + (0.119999997 * sc5d)))));
float sc62 = (1.0 - smoothstep(0.0, 0.920000017, abs(((sc5f + (0.189999998 * sc5e)) - (0.129999995 * sc5d)))));
float sc63 = ((((0.0460000001 * sc60) * (1.0 - smoothstep(-0.360000014, 0.74000001, sc5e))) + ((0.0659999996 * sc61) * smoothstep(-0.670000017, 0.430000007, sc5e))) + (0.0460000001 * sc62));
float sc64 = smoothstep(0.319999993, 0.899999976, ((-sc5e) * sign(sc51.x)));
float sc65 = (sc64 * smoothstep(-0.400000006, -0.200000003, (sc57.z / sc55)));
return (((sc5a * sc55) * smoothstep((0.0799999982 - (0.400000006 * sc65)), 0.850000024, sc59)) * sc63);
}
float sc66 = (atan_emu(sc58, (sc5b + (sc55 * 0.620000005))) / 3.14159012);
float sc67 = f_cresta((((((sc66 * 5.4000001) / sc56) + 0.300000012) + (0.340000004 * sc5d)) + (0.119999997 * sc5c)));
float sc68 = ((smoothstep(-0.949999988, 0.449999988, sc59) * exp((((-sc5c) * sc5c) * 0.300000012))) * (0.720000029 + (0.550000012 * sc5d)));
return (((sc5a * smoothstep(3.20000005, 2.29999995, (abs(sc58) / sc55))) * sc55) * (((0.300000012 * sc68) * sc67) + ((0.0350000001 * smoothstep(0.200000003, 1.0, sc59)) * exp((((-sc5c) * sc5c) * 1.39999998)))));
}
float f_pSpalla_float4(in float3 sc6a, in float4 sc6b, in float sc6c)
{
float sc6d = smoothstep(-0.449999988, 0.75, sc6b.w);
if ((sc6d < 0.0199999996))
{
return 0.0;
}
float s1346 = {0};
if ((sc6a.x < 0.0))
{
(s1346 = -1.0);
}
else
{
(s1346 = 1.0);
}
float sc6e = s1346;
float3 sc6f = (sc6a - sc6b.xyz);
(sc6f.x *= sc6e);
float sc70 = f_storto(sc6a);
float sc71 = exp(((-dot((sc6f - float3(-0.0450000018, 0.0599999987, 0.0)), (sc6f - float3(-0.0450000018, 0.0599999987, 0.0)))) / 0.00600000005));
float sc72 = ((0.0149999997 * sc71) * f_cresta((((sc6f.x + (0.219999999 * abs(sc6f.z))) + (0.0120000001 * sc70)) / (0.0460000001 * sc6c))));
float2 sc73 = vec2_ctor(((-sc6f.x) - 0.0149999997), ((-sc6f.y) - 0.0350000001));
float sc74 = length(sc73);
float sc75 = atan_emu(sc73.y, sc73.x);
float sc76 = (0.100000001 + (0.0700000003 * sc70));
(sc72 += (((((0.0120000001 * smoothstep(0.0350000001, 0.100000001, sc74)) * exp((((-sc74) * sc74) / ((sc76 * sc76) + 0.0120000001)))) * smoothstep(-0.899999976, -0.100000001, sc75)) * smoothstep(1.89999998, 1.20000005, sc75)) * f_cresta((((((sc75 * 1.54999995) / sc6c) + (sc74 * 2.20000005)) + (0.449999988 * sc70)) + 0.200000003))));
return (sc6d * sc72);
}
float f_pVita_float4(in float3 sc78, in float4 sc79, in float sc7a)
{
float sc7b = atan_emu(sc78.x, (sc78.z + 0.00999999978));
float sc7c = (sc78.y - sc79.w);
float sc7d = f_storto((sc78 * float3(0.600000024, 0.800000012, 0.600000024)));
float sc7e = exp((((-sc7c) * sc7c) / 0.0170000009));
if ((sc7e < 0.0299999993))
{
return 0.0;
}
float sc7f = (sc79.x * cos(sc7b));
float sc80 = ((-sc79.y) * sin(sc7b));
float sc81 = smoothstep(0.100000001, 0.850000024, (sc7f + sc80));
float sc82 = ((sc7c + (0.0219999999 * cos((sc7b * 2.0)))) + (0.0120000001 * sc7d));
return (sc7e * (((0.023 * sc81) * f_cresta(((sc82 / (0.0469999984 * sc7a)) + 0.400000006))) + ((0.00749999983 * smoothstep(0.119999997, 0.699999988, abs(sc79.z))) * f_cresta((((sc7c + ((sign(sc79.z) * sc7b) * 0.100000001)) / (0.0520000011 * sc7a)) + (0.300000012 * sc7d))))));
}
float f_pAnca_float4(in float3 sc84, in float4 sc85, in float sc86)
{
float sc87 = smoothstep(0.25, 1.5, sc85.w);
float2 sc88 = vec2_ctor((abs(sc84.x) - abs(sc85.x)), (sc84.y - sc85.y));
float sc89 = ((sc88.y + 0.0920000002) - (0.479999989 * sc88.x));
float sc8a = ((0.00899999961 * (1.0 - smoothstep(0.0, (0.0540000014 * sc86), abs(sc89)))) - (0.00300000003 * (1.0 - smoothstep(0.0, (0.0329999998 * sc86), abs((sc89 + 0.0540000014))))));
return (((sc87 * sc8a) * smoothstep(-0.0299999993, 0.0500000007, sc84.z)) * (1.0 - smoothstep(0.0399999991, 0.119999997, abs(sc88.x))));
}
float f_passoTuta(in bool sca2, in bool sca3)
{
float s1347 = {0};
if ((sca2 && sca3))
{
(s1347 = 3.58585858);
}
else
{
(s1347 = 3.5999999);
}
return s1347;
}
float3 f_puntoTuta(in float sca5, in float sca6, in float sca7, in float sca8, in float sca9)
{
float scaa = abs((frac((sca6 / sca7)) - 0.5));
float scab = (1.0 - smoothstep(0.159999996, 0.469999999, (sca9 / sca7)));
float scac = lerp(0.74000001, (1.0 - smoothstep(0.310000002, 0.430000007, scaa)), scab);
float scad = (0.300000012 + (0.5 * sca8));
float scae = ((1.0 - smoothstep(max(0.0, (0.600000024 - scad)), scad, sca5)) * min(1.0, (0.600000024 / scad)));
float scaf = ((scae * scac) * (1.0 - smoothstep(1.60000002, 3.79999995, sca8)));
float scb0 = (scaf * (1.0 - ((0.550000012 * smoothstep(0.0399999991, 0.389999986, scaa)) * scab)));
float scb1 = ((scae * smoothstep(0.360000014, 0.479999989, scaa)) * (1.0 - smoothstep(0.180000007, 0.649999976, max(sca8, sca9))));
return vec3_ctor(scaf, scb0, scb1);
}
float f_intreccioTuta(in float scb3, in float scb4)
{
return (sin((scb3 * 6.28318548)) * (1.0 - smoothstep(0.140000001, 0.460000008, scb4)));
}
float3 f_tessutoCucito(in float2 scb6, in float3 scb7, in float3 scb8, in float3 scb9, inout float scba, inout float scbb)
{
float scbc = (scb6.x * 8.0);
float scbd = floor(scbc);
float scbe = clamp(((frac(scbc) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float scbf = (scb6.y * 2000.0);
bool scc0 = (scbd == 4.0);
bool scc1 = (scbd == 5.0);
bool scc2 = (scbd == 6.0);
bool scc3 = (scbf > 180.0);
bool s1348 = scc2;
if ((!s1348))
{
bool s1349 = scc0;
if (s1349)
{
(s1349 = (!scc3));
}
(s1348 = s1349);
}
bool scc4 = s1348;
float s134a = {0};
if (scc3)
{
(s134a = 200.0);
}
else
{
(s134a = 0.0);
}
(scbf -= s134a);
float s134b = {0};
if (scc2)
{
(s134b = 120.0);
}
else
{
float s134c = {0};
if (scc1)
{
(s134c = 154.0);
}
else
{
float s134d = {0};
if (scc0)
{
float s134e = {0};
if (scc3)
{
(s134e = 87.0);
}
else
{
(s134e = 40.0);
}
(s134d = s134e);
}
else
{
float s134f = {0};
if (scc3)
{
(s134f = 44.0);
}
else
{
(s134f = 130.0);
}
(s134d = s134f);
}
(s134c = s134d);
}
(s134b = s134c);
}
float scc5 = s134b;
float s1350 = {0};
if (scc2)
{
(s1350 = 540.0);
}
else
{
float s1351 = {0};
if (scc1)
{
(s1351 = 180.0);
}
else
{
float s1352 = {0};
if (scc0)
{
float s1353 = {0};
if (scc3)
{
(s1353 = 28.0);
}
else
{
(s1353 = 355.0);
}
(s1352 = s1353);
}
else
{
float s1354 = {0};
if ((scbd == 3.0))
{
(s1354 = 19.0);
}
else
{
(s1354 = 116.0);
}
(s1352 = s1354);
}
(s1351 = s1352);
}
(s1350 = s1351);
}
float scc6 = s1350;
float scc7 = (scbe * scc6);
float s1355 = {0};
if (scc4)
{
(s1355 = 999.0);
}
else
{
(s1355 = min(scc7, (scc6 - scc7)));
}
float scc8 = s1355;
float scc9 = min(scbf, (scc5 - scbf));
float scca = min(scc8, scc9);
float2 sccb = max(float2(0.0799999982, 0.0799999982), (fwidth(vec2_ctor(scc7, scbf)) * exp2(_uuScarto)));
bool sccc = (scc8 < scc9);
float3 s1356 = {0, 0, 0};
if (scc0)
{
(s1356 = scb8);
}
else
{
(s1356 = scb7);
}
float3 sccd = s1356;
if (scc2)
{
(sccd = lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), scb7, 0.119999997));
}
if (scc1)
{
(sccd = ((scb7 * 0.899999976) + float3(0.00499999989, 0.00499999989, 0.00499999989)));
}
float s1357 = {0};
if ((scbd == 3.0))
{
(s1357 = 2.5999999);
}
else
{
(s1357 = 4.0);
}
float scce = abs((scca - s1357));
if (scc1)
{
(scce = min(scce, abs((scca - 8.0))));
float sccf = min(abs((scbf - 46.0)), abs((scbf - 108.0)));
bool s1358 = (sccf < scce);
if (s1358)
{
(s1358 = (scc8 > 8.0));
}
if (s1358)
{
(scce = sccf);
(sccc = false);
}
}
float s1359 = {0};
if (sccc)
{
(s1359 = sccb.x);
}
else
{
(s1359 = sccb.y);
}
float scd0 = s1359;
float s135a = {0};
if (sccc)
{
(s135a = sccb.y);
}
else
{
(s135a = sccb.x);
}
float scd1 = s135a;
float s135b = {0};
if (sccc)
{
(s135b = scbf);
}
else
{
(s135b = scc7);
}
float scd2 = s135b;
float3 scd3 = f_puntoTuta(scce, scd2, f_passoTuta(scc0, scc4), scd0, scd1);
float scd4 = ((1.0 - smoothstep(0.449999988, (1.35000002 + (scd0 * 0.5)), scce)) * (1.0 - smoothstep(1.45000005, 4.0, scd0)));
float scd5 = (1.0 - smoothstep(0.0, 2.79999995, scca));
(sccd *= (((1.0 - (0.209999993 * scd4)) - (0.170000002 * scd5)) - (0.230000004 * scd3.z)));
float scd6 = (1.0 - smoothstep(0.200000003, 1.60000002, abs((scca - 1.60000002))));
float s135c = {0};
if (scc0)
{
(s135c = 0.75999999);
}
else
{
(s135c = 0.239999995);
}
(sccd = lerp(sccd, lerp(sccd, scb9, 0.189999998), (scd6 * s135c)));
float3 scd7 = min(float3(0.779999971, 0.779999971, 0.779999971), ((sccd * 1.51999998) + float3(0.0469999984, 0.0520000011, 0.0590000004)));
(sccd = lerp(sccd, scd7, scd3.x));
(scba += ((((0.000260000001 * scd6) - (0.000180000003 * scd4)) + (0.00033000001 * scd3.y)) - (0.000119999997 * scd3.z)));
float s135d = {0};
if (scc0)
{
(s135d = 0.270000011);
}
else
{
(s135d = 0.449999988);
}
float s135e = {0};
if (scc0)
{
(s135e = 0.0);
}
else
{
float s135f = {0};
if (scc2)
{
(s135f = 0.25);
}
else
{
(s135f = 0.140000001);
}
(s135e = s135f);
}
float scd8 = ((scbf * s135d) + (scc7 * s135e));
float scd9 = f_intreccioTuta(scd8, (fwidth(scd8) * exp2(_uuScarto)));
float scda = (f_intreccioTuta(scc7, sccb.x) * (1.0 - scd3.x));
float s1360 = {0};
if ((scc2 || scc0))
{
(s1360 = 0.129999995);
}
else
{
(s1360 = 0.0549999997);
}
(sccd *= ((1.0 + (scd9 * s1360)) + (0.0480000004 * scda)));
float s1361 = {0};
if (scc0)
{
(s1361 = 0.00026999999);
}
else
{
(s1361 = 9.00000014e-05);
}
(scba += ((scd9 * s1361) + (3.50000009e-05 * scda)));
float s1362 = {0};
if (scc0)
{
(s1362 = 0.910000026);
}
else
{
float s1363 = {0};
if (scc2)
{
(s1363 = 0.670000017);
}
else
{
float s1364 = {0};
if (scc1)
{
(s1364 = 0.850000024);
}
else
{
(s1364 = 0.810000002);
}
(s1363 = s1364);
}
(s1362 = s1363);
}
(scbb = (((s1362 - (0.0850000009 * scd3.y)) + (0.0350000001 * scd9)) + (0.0179999992 * scda)));
return sccd;
}
float3 f_davantiPista_int(in float scdc, in int scdd, in float3 scde, in float3 scdf, in float3 sce0)
{
if ((scdd < 0))
{
return lerp(scde, scdf, step(1.31799996, scdc));
}
if ((scdd > 6))
{
(scdd -= 7);
}
if ((scdd == 1))
{
float3 s1365 = {0, 0, 0};
if ((scdc > 1.38300002))
{
(s1365 = scdf);
}
else
{
float3 s1366 = {0, 0, 0};
if ((scdc > 1.35300004))
{
(s1366 = sce0);
}
else
{
(s1366 = scde);
}
(s1365 = s1366);
}
return s1365;
}
if ((scdd == 2))
{
float3 s1367 = {0, 0, 0};
if ((scdc > 1.30400002))
{
(s1367 = sce0);
}
else
{
float3 s1368 = {0, 0, 0};
if ((scdc > 1.17799997))
{
(s1368 = scdf);
}
else
{
(s1368 = scde);
}
(s1367 = s1368);
}
return s1367;
}
if ((scdd == 3))
{
float3 s1369 = {0, 0, 0};
if ((scdc > 1.38300002))
{
(s1369 = scdf);
}
else
{
(s1369 = scde);
}
return s1369;
}
if ((scdd == 4))
{
float3 s136a = {0, 0, 0};
if ((scdc > 1.30400002))
{
(s136a = scde);
}
else
{
(s136a = scdf);
}
return s136a;
}
if ((scdd == 5))
{
float3 s136b = {0, 0, 0};
if ((scdc > 1.30400002))
{
(s136b = scde);
}
else
{
float3 s136c = {0, 0, 0};
if ((scdc > 1.17799997))
{
(s136c = sce0);
}
else
{
(s136c = scdf);
}
(s136b = s136c);
}
return s136b;
}
if ((scdd == 6))
{
float3 s136d = {0, 0, 0};
bool s136e = (scdc > 1.35300004);
if (s136e)
{
(s136e = (scdc < 1.38300002));
}
if (s136e)
{
(s136d = sce0);
}
else
{
(s136d = scde);
}
return s136d;
}
return scde;
}
float3 f_rifinituraTuta(in float sce2, in float sce3, in float3 sce4, in float3 sce5, in float3 sce6, in float3 sce7, in float sce8, inout float sce9, inout float scea, inout float sceb, inout float scec)
{
float sced = floor((sce3 / 100.0));
float scee = (sce3 - (floor((sce3 / 200.0)) * 200.0));
float3 scef = {0, 0, 0};
(sceb = 0.0);
(scec = 1.0);
(scea = 0.819999993);
bool s136f = (sced > 11.5);
if (s136f)
{
(s136f = (sced < 13.5));
}
if (s136f)
{
float scf0 = (scee / 10.0);
(scef = lerp(float3(0.300000012, 0.310000002, 0.330000013), float3(0.159999996, 0.165000007, 0.180000007), smoothstep(0.449999988, 0.800000012, scf0)));
(sceb = 0.850000024);
(scec = 0.0);
(scea = lerp(0.300000012, 0.460000008, smoothstep(0.5, 0.899999976, scf0)));
return scef;
}
bool s1370 = (sced > 13.5);
if (s1370)
{
(s1370 = (sced < 15.5));
}
if (s1370)
{
(scef = float3(0.0219999999, 0.0240000002, 0.0280000009));
(scea = 0.439999998);
(scec = 0.0);
return scef;
}
bool s1371 = (sced > 9.5);
if (s1371)
{
(s1371 = (sced < 11.5));
}
if (s1371)
{
float scf1 = frac(((scee / 1.70000005) + (sce2 * 2.0)));
float scf2 = (smoothstep(0.0500000007, 0.5, scf1) * smoothstep(1.0, 0.550000012, scf1));
(scef = (lerp(float3(0.0179999992, 0.0199999996, 0.0250000004), (lerp(sce6, float3(0.5, 0.5, 0.5), 0.300000012) * 0.800000012), step(0.720000029, frac(((scee / 5.0999999) - sce2)))) * (0.600000024 + (0.600000024 * scf2))));
(scea = 0.779999971);
return scef;
}
bool s1372 = (sced > 15.5);
if (s1372)
{
(s1372 = (sced < 17.5));
}
if (s1372)
{
(scef = float3(0.800000012, 0.819999993, 0.839999974));
(scef = lerp(scef, float3(0.0299999993, 0.170000002, 0.419999987), step(48.0, scee)));
(scef = lerp(scef, float3(0.800000012, 0.200000003, 0.0500000007), (step(44.0, scee) * step(scee, 48.0))));
float scf3 = ((((step(12.0, scee) * step(scee, 26.0)) * step(0.119999997, sce2)) * step(sce2, 0.879999995)) * step(0.449999988, frac(((sce2 * 23.0) + (0.600000024 * sin((sce2 * 61.0)))))));
(scef = lerp(scef, float3(0.0299999993, 0.0299999993, 0.0299999993), scf3));
(scef = lerp(scef, float3(0.25, 0.25, 0.25), ((((step(0.119999997, sce2) * step(sce2, (0.300000012 + (0.25 * step(0.5, frac((scee * 0.0829999968))))))) * step(31.0, scee)) * step(scee, 41.0)) * step(0.550000012, frac((scee / 5.0))))));
(scea = 0.219999999);
(scec = 0.0);
return scef;
}
bool s1373 = (sced > 7.5);
if (s1373)
{
(s1373 = (sced < 8.5));
}
if (s1373)
{
float scf4 = (abs((sce2 - 0.5)) * 2.0);
(scef = lerp(lerp(sce6, float3(0.600000024, 0.620000005, 0.639999986), 0.720000029), (sce4 * 0.550000012), smoothstep(0.620000005, 0.800000012, scf4)));
(scea = 0.400000006);
(scec = 0.300000012);
(sce9 += (0.000119999997 * (1.0 - (scf4 * scf4))));
return scef;
}
if ((sced > 18.5))
{
float scf5 = (min(sce2, (1.0 - sce2)) * 20.0);
float scf6 = max(0.0799999982, (fwidth(scee) * exp2(_uuScarto)));
(scef = lerp(float3(0.0299999993, 0.0329999998, 0.0399999991), sce4, 0.100000001));
float scf7 = f_intreccioTuta((scee / 1.60000002), (scf6 / 1.60000002));
(scef *= (1.0 + (0.280000001 * scf7)));
float3 scf8 = f_puntoTuta(abs((scf5 - 2.4000001)), scee, 3.4000001, max(0.0799999982, ((fwidth(sce2) * exp2(_uuScarto)) * 20.0)), scf6);
(scef = lerp(scef, float3(0.159999996, 0.170000002, 0.189999998), (scf8.x * 0.800000012)));
(sce9 += ((7.9999998e-05 * scf7) + (0.000300000014 * scf8.y)));
(scea = 0.879999995);
return scef;
}
bool scf9 = (sced < 3.5);
bool s1374 = (sced > 3.5);
if (s1374)
{
(s1374 = (sced < 5.5));
}
bool scfa = s1374;
bool s1375 = (sced > 5.5);
if (s1375)
{
(s1375 = (sced < 7.5));
}
bool scfb = s1375;
bool s1376 = (sced > 8.5);
if (s1376)
{
(s1376 = (sced < 9.5));
}
bool scfc = s1376;
bool scfd = (sced > 17.5);
if ((scfc || scfd))
{
(scee = mod_emu(sce3, 100.0));
}
float s1377 = {0};
if (scf9)
{
(s1377 = 138.0);
}
else
{
float s1378 = {0};
if (scfa)
{
(s1378 = 147.0);
}
else
{
float s1379 = {0};
if (scfb)
{
(s1379 = 46.0);
}
else
{
float s137a = {0};
if (scfc)
{
(s137a = 68.0);
}
else
{
(s137a = 560.0);
}
(s1379 = s137a);
}
(s1378 = s1379);
}
(s1377 = s1378);
}
float scfe = s1377;
float s137b = {0};
if (scf9)
{
(s137b = 150.0);
}
else
{
float s137c = {0};
if (scfa)
{
(s137c = 45.0);
}
else
{
float s137d = {0};
if (scfb)
{
(s137d = 655.0);
}
else
{
float s137e = {0};
if (scfc)
{
(s137e = 70.0);
}
else
{
(s137e = 38.0);
}
(s137d = s137e);
}
(s137c = s137d);
}
(s137b = s137c);
}
float scff = s137b;
if (scfb)
{
(scee *= 3.44700003);
}
float2 sd00 = vec2_ctor((sce2 * scfe), scee);
float2 sd01 = max(float2(0.0799999982, 0.0799999982), (fwidth(sd00) * exp2(_uuScarto)));
float s137f = {0};
if (scfd)
{
(s137f = 999.0);
}
else
{
(s137f = min(sd00.x, (scfe - sd00.x)));
}
float sd02 = s137f;
float sd03 = min(scee, (scff - scee));
float sd04 = min(sd02, sd03);
bool sd05 = (sd02 < sd03);
float3 s1380 = {0, 0, 0};
if (scfd)
{
float3 s1381 = {0, 0, 0};
if ((sce8 > 0.5))
{
(s1381 = sce4);
}
else
{
(s1381 = sce7);
}
float s1382 = {0};
if ((sce8 > 0.5))
{
(s1382 = 0.300000012);
}
else
{
(s1382 = 0.519999981);
}
(s1380 = lerp(s1381, float3(0.0199999996, 0.0219999999, 0.0270000007), s1382));
}
else
{
float3 s1383 = {0, 0, 0};
if (scfc)
{
(s1383 = (lerp(sce7, sce5, 0.5) * 0.819999993));
}
else
{
float3 s1384 = {0, 0, 0};
if ((sce8 > 0.5))
{
(s1384 = sce4);
}
else
{
float s1385 = {0};
if (scf9)
{
(s1385 = 0.920000017);
}
else
{
(s1385 = 1.0);
}
(s1384 = (sce7 * s1385));
}
(s1383 = s1384);
}
(s1380 = s1383);
}
(scef = s1380);
if (scfd)
{
float sd06 = f_intreccioTuta((sd00.x / 3.0999999), (sd01.x / 3.0999999));
(scef *= (1.0 + ((0.159999996 * sd06) * (1.0 - (sce8 * 0.600000024)))));
(sce9 += ((0.000300000014 * sd06) * (1.0 - (sce8 * 0.600000024))));
}
else
{
if (scfc)
{
float2 sd07 = vec2_ctor(min((sd00.x - 10.0), ((scfe - 10.0) - sd00.x)), min((scee - 9.0), (52.0 - scee)));
float sd08 = smoothstep(-0.400000006, 0.600000024, min(sd07.x, sd07.y));
float3 sd09 = lerp(float3(0.600000024, 0.639999986, 0.680000007), float3(0.0299999993, 0.170000002, 0.419999987), step(38.0, scee));
(sd09 = lerp(sd09, float3(0.0500000007, 0.0500000007, 0.0500000007), ((step(0.5, frac((sd00.x / 4.30000019))) * step(scee, 22.0)) * step(14.0, scee))));
(scef = lerp(scef, sd09, sd08));
(scea = lerp(scea, 0.159999996, sd08));
(scec = (1.0 - sd08));
(sce9 -= (0.000500000024 * sd08));
if ((sd08 > 0.5))
{
return scef;
}
}
}
float sd0a = abs((sd04 - 2.5999999));
float sd0b = abs((sd04 - 7.5999999));
float sd0c = min(sd0a, sd0b);
float s1386 = {0};
if (sd05)
{
(s1386 = scee);
}
else
{
(s1386 = sd00.x);
}
float s1387 = {0};
if (sd05)
{
(s1387 = sd01.x);
}
else
{
(s1387 = sd01.y);
}
float s1388 = {0};
if (sd05)
{
(s1388 = sd01.y);
}
else
{
(s1388 = sd01.x);
}
float3 sd0d = f_puntoTuta(sd0c, s1386, 3.5, s1387, s1388);
float s1389 = {0};
if (sd05)
{
(s1389 = sd01.x);
}
else
{
(s1389 = sd01.y);
}
float sd0e = s1389;
float sd0f = (1.0 - smoothstep(1.39999998, 4.0, sd0e));
float sd10 = ((1.0 - smoothstep(0.449999988, (1.39999998 + (sd0e * 0.5)), sd0c)) * sd0f);
float sd11 = (1.0 - smoothstep(0.0, 2.5999999, sd04));
(scef *= (((1.0 - (0.219999999 * sd10)) - (0.200000003 * sd11)) - (0.219999999 * sd0d.z)));
(scef = lerp(scef, min(float3(0.800000012, 0.800000012, 0.800000012), ((scef * 1.5) + float3(0.0450000018, 0.0500000007, 0.057))), sd0d.x));
float sd12 = ((sd00.x + sd00.y) * 0.419999987);
float sd13 = f_intreccioTuta(sd12, (fwidth(sd12) * exp2(_uuScarto)));
(scef *= (1.0 + (0.0599999987 * sd13)));
(sce9 += (((((4.99999987e-05 * sd13) - (0.000199999995 * sd10)) + (0.000300000014 * sd0d.y)) - (9.99999975e-05 * sd0d.z)) + ((0.000199999995 * smoothstep(0.200000003, 1.60000002, sd04)) * (1.0 - smoothstep(2.0, 5.0, sd04)))));
(scea = ((0.810000002 + (0.0299999993 * sd13)) - (0.0799999982 * sd0d.y)));
return scef;
}
float3 f_telaVera(in float3 sd15)
{
(sd15 = max(sd15, float3(0.0, 0.0, 0.0)));
float sd16 = dot(sd15, float3(0.212599993, 0.715200007, 0.0722000003));
float sd17 = max(sd15.x, max(sd15.y, sd15.z));
(sd15 = lerp(vec3_ctor(sd16), sd15, (0.930000007 - (0.0700000003 * smoothstep(0.25, 0.899999976, sd17)))));
float s138a = {0};
if ((sd17 < 0.360000014))
{
(s138a = sd17);
}
else
{
(s138a = (0.360000014 + (0.400000006 * (1.0 - exp(((-(sd17 - 0.360000014)) / 0.400000006))))));
}
float sd18 = s138a;
return (((sd15 * (sd18 / max(sd17, 9.99999975e-05))) * 0.970000029) + float3(0.0209999997, 0.0215000007, 0.023));
}
void f_luceStoffa__sReflectedLight_0(inout _sReflectedLight_0 sd1a, in float3 sd1b, in float3 sd1c, in float sd1d, in float sd1e, in float sd1f)
{
float sd20 = (1.0 - clamp(dot(sd1b, normalize(sd1c)), 0.0, 1.0));
float sd21 = ((sd20 * sd20) * (1.0 - (0.449999988 * sd20)));
float sd22 = (1.0 - smoothstep(0.620000005, 0.910000026, sd1e));
float sd23 = lerp(1.0, (0.170000002 + (0.200000003 * sd22)), sd1d);
(sd1a._udirectSpecular *= sd23);
(sd1a._uindirectSpecular *= sd23);
(sd1a._uindirectDiffuse *= (1.0 + ((sd1d * (0.0900000036 + (0.649999976 * sd1f))) * sd21)));
}
float f_caso(in float2 seaf);
;
float f_onde(in float2 seb2);
;
float4 f_cella_int(in int se8d);
;
float2 f_filaCalzone(in float sd2b, in float sd2c, in float sd2d)
{
float sd2e = (1.0 - smoothstep(0.800000012, 2.20000005, sd2d));
float sd2f = abs(sd2b);
return vec2_ctor(((smoothstep((0.550000012 + (sd2d * 0.5)), 0.200000003, sd2f) * step(0.340000004, frac((sd2c * 290.0)))) * sd2e), (smoothstep((1.5 + sd2d), 0.200000003, sd2f) * (1.0 - smoothstep(2.0, 7.0, sd2d))));
}
void f_cuciCalzone(inout float3 sd31, in float sd32, in float sd33, in float sd34, in float sd35)
{
float2 sd36 = f_filaCalzone((sd32 - 2.20000005), sd33, sd34);
float2 sd37 = f_filaCalzone((sd32 - 6.5999999), (sd33 + 0.00170000002), sd34);
float sd38 = (smoothstep((1.10000002 + sd34), 0.100000001, abs(sd32)) * (1.0 - smoothstep(2.5, 9.0, sd34)));
(sd31 *= ((1.0 - (0.400000006 * sd38)) - (0.129999995 * max(sd36.y, sd37.y))));
(sd31 = lerp(sd31, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd31 * 1.5) + 0.0350000001)), (max(sd36.x, sd37.x) * 0.800000012)));
(sc9f += (((((0.000419999997 * smoothstep(-0.600000024, 0.600000024, sd32)) * smoothstep(9.0, 7.0, sd32)) - (0.000260000001 * max(sd36.y, sd37.y))) + (0.000199999995 * max(sd36.x, sd37.x))) * sd35));
}
float3 f_taglioCalzone_int(in float3 sd3a, in float3 sd3b, in int sd3c, in float sd3d, inout float sd3e)
{
float3 sd3f = _uvRest;
float sd40 = sd3f.y;
float2 sd41 = vec2_ctor(((abs(sd3f.x) - 0.0879999995) - (0.0289999992 * clamp(((0.894999981 - sd40) / 0.800000012), 0.0, 1.0))), (sd3f.z + 0.00400000019));
float sd42 = max(length(sd41), 0.00999999978);
float sd43 = atan_emu(sd41.x, sd41.y);
float sd44 = abs(sd43);
float sd45 = ((sd43 - 1.62) * sd42);
float3 sd46 = lerp((sd3a * 0.419999987), float3(0.0140000004, 0.0170000009, 0.0240000002), 0.349999994);
float sd47 = dot(sd3a, float3(0.300000012, 0.550000012, 0.150000006));
float3 s138b = {0, 0, 0};
if ((sd47 < 0.0299999993))
{
(s138b = ((sd3a * 1.89999998) + 0.0120000001));
}
else
{
(s138b = (sd3a * 0.699999988));
}
float3 sd48 = s138b;
(sd3e = 1000.0);
if ((sd3c == 1))
{
float sd49 = (0.0299999993 + (0.0199999996 * smoothstep(0.300000012, 0.800000012, sd40)));
float sd4a = (abs(sd45) - sd49);
(sd3a = lerp(sd3a, sd3b, smoothstep(sd3d, (-sd3d), sd4a)));
(sd3e = sd4a);
}
else
{
if ((sd3c == 2))
{
float sd4b = max((abs(((sd40 - 0.485000014) - (0.0199999996 * cos((sd43 * 2.0))))) - 0.135000005), ((sd44 - 1.01999998) * sd42));
(sd3a = lerp(sd3a, sd46, (smoothstep(sd3d, (-sd3d), sd4b) * 0.850000024)));
(sd3e = sd4b);
}
else
{
if ((sd3c == 3))
{
float sd4c = (abs(((sd43 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd40))) * sd42)) - 0.00419999985);
(sd3a = lerp(sd3a, sd3b, (smoothstep(sd3d, (-sd3d), sd4c) * step(sd40, 0.800000012))));
float sd4d = ((sd43 - lerp(0.300000012, 1.62, smoothstep(0.75999999, 0.439999998, sd40))) * sd42);
(sd3a = lerp(sd3a, sd46, ((smoothstep((-sd3d), sd3d, (sd4d - 0.00419999985)) * smoothstep(sd3d, (-sd3d), sd45)) * 0.800000012)));
}
else
{
if ((sd3c == 4))
{
float sd4e = ((sd40 - 0.430000007) - (0.0500000007 * sin(((sd43 * 0.5) + 0.5))));
(sd3a = lerp(sd3a, sd46, (smoothstep(sd3d, (-sd3d), sd4e) * 0.899999976)));
(sd3a = lerp(sd3a, sd3b, smoothstep(sd3d, (-sd3d), (abs((sd4e - 0.00899999961)) - 0.00449999981))));
(sd3e = sd4e);
}
else
{
if ((sd3c == 5))
{
float sd4f = (abs((abs((sd45 - 0.00600000005)) - 0.0130000003)) - 0.00620000018);
(sd3a = lerp(sd3a, sd3b, (smoothstep(sd3d, (-sd3d), sd4f) * smoothstep(0.189999998, 0.200000003, sd40))));
(sd3e = sd4f);
}
else
{
if ((sd3c == 6))
{
float2 sd50 = (vec2_ctor(((sd43 * sd42) + (sd3f.x * 0.300000012)), sd40) * 13.0);
(sd50 += (0.5 * vec2_ctor(f_onde((sd50 * 0.5)), f_onde(((sd50 * 0.5) + 7.0)))));
float2 sd51 = floor(sd50);
float2 sd52 = frac(sd50);
float s138c = {0};
if ((f_caso(sd51) > 0.5))
{
(s138c = 1.0);
}
else
{
(s138c = -1.0);
}
float s138d = {0};
if ((f_caso(sd51) > 0.5))
{
(s138d = 0.0);
}
else
{
(s138d = 1.0);
}
float sd53 = step(((sd52.x * s138c) + s138d), sd52.y);
float sd54 = f_caso((sd51 + (sd53 * 17.0)));
(sd3a = lerp(sd3a, sd48, ((step(0.449999988, sd54) * 0.75) + (step(0.819999993, sd54) * 0.25))));
}
}
}
}
}
}
return sd3a;
}
void f_calzoniNeve_int(inout float3 sd56, in float3 sd57, in float3 sd58, in int sd59, in float sd5a, in float sd5b, in float sd5c)
{
float3 sd5d = _uvRest;
float sd5e = abs(sd5d.x);
float sd5f = sd5d.y;
float sd60 = clamp(((0.894999981 - sd5f) / 0.800000012), 0.0, 1.0);
float2 sd61 = vec2_ctor(((sd5e - 0.0879999995) - (0.0289999992 * sd60)), (sd5d.z + 0.00400000019));
float sd62 = max(length(sd61), 0.00999999978);
float sd63 = atan_emu(sd61.x, sd61.y);
float sd64 = abs(sd63);
float sd65 = max(0.00039999999, (sd5a * 0.000600000028));
float sd66 = smoothstep(0.800000012, 0.74000001, sd5f);
float sd67 = ((sd63 - 1.62) * sd62);
float sd68 = ((sd63 + 1.62) * sd62);
float sd69 = smoothstep(1.35000002, 0.899999976, sd64);
float sd6a = smoothstep(1.75, 2.29999995, sd64);
float sd6b = {0};
(sd56 = f_taglioCalzone_int(sd56, sd58, sd59, sd65, sd6b));
if ((sd5b < 0.00999999978))
{
return;
}
if ((sd59 != 5))
{
f_cuciCalzone(sd56, (sd67 * 1000.0), sd5f, sd5a, sd5b);
}
f_cuciCalzone(sd56, ((-sd68) * 1000.0), sd5f, sd5a, (sd5b * sd66));
bool s138e = (abs(sd6b) < 0.0120000001);
if (s138e)
{
(s138e = (sd59 != 5));
}
if (s138e)
{
float s138f = {0};
if ((sd59 == 1))
{
(s138f = sd5f);
}
else
{
(s138f = (sd63 * sd62));
}
f_cuciCalzone(sd56, (sd6b * 1000.0), s138f, sd5a, sd5b);
}
if ((sd64 > 1.5))
{
f_cuciCalzone(sd56, (((0.846000016 - (0.0299999993 * smoothstep(0.100000001, 0.0, sd5e))) - sd5f) * 1000.0), sd5d.x, sd5a, sd5b);
}
float sd6c = ((((abs((sd5f - 0.714999974)) * 0.550000012) + (max(0.0, (abs((sd5d.z + 0.00999999978)) - 0.0)) * 1.0)) - 0.0579999983) * 1000.0);
bool s1390 = (sd5e < 0.061999999);
if (s1390)
{
(s1390 = (abs(sd6c) < 12.0));
}
if (s1390)
{
f_cuciCalzone(sd56, sd6c, (sd5d.z + sd5f), sd5a, sd5b);
}
{ for(int sd6d = {0}; (sd6d < 2); (sd6d++))
{
float s1391 = {0};
if ((sd6d == 0))
{
(s1391 = 1.0);
}
else
{
(s1391 = -1.0);
}
float sd6e = s1391;
float sd6f = ((1.62 - sd64) / 0.720000029);
bool s1392 = (sd6f < 0.0);
if ((!s1392))
{
(s1392 = (sd6f > 1.0));
}
if (s1392)
{
continue;
}
float sd70 = ((((sd5f - 0.49000001) - (sd6e * (0.0520000011 - (0.0260000005 * sd6f)))) * 1000.0) * sd6e);
float sd71 = (1.0 - smoothstep(0.75, 1.0, sd6f));
float2 sd72 = f_filaCalzone((sd70 - 2.4000001), (sd64 * sd62), sd5a);
float sd73 = ((smoothstep((1.20000005 + sd5a), 0.100000001, abs(sd70)) * sd71) * (1.0 - smoothstep(2.5, 9.0, sd5a)));
(sd56 *= (1.0 - (0.360000014 * sd73)));
(sd56 = lerp(sd56, min(float3(0.800000012, 0.800000012, 0.800000012), ((sd56 * 1.5) + 0.0350000001)), ((sd72.x * sd71) * 0.75)));
(sc9f += (((-0.00039999999 * sd73) + (((0.00109999999 * exp((((-sd70) * sd70) * 0.00600000005))) * sd71) * step(0.0, (-sd70)))) * sd5b));
}
}
int s1393 = {0};
if ((sd5d.x < 0.0))
{
(s1393 = 195);
}
else
{
(s1393 = 194);
}
float sd74 = smoothstep(0.25, 1.10000002, f_cella_int(s1393).w);
int s1394 = {0};
if ((sd5d.x < 0.0))
{
(s1394 = 213);
}
else
{
(s1394 = 212);
}
float sd75 = smoothstep(0.349999994, 1.45000005, f_cella_int(s1394).w);
bool s1395 = (sd5d.z < 0.0);
if (s1395)
{
(s1395 = (sd5f > 0.680000007));
}
if (s1395)
{
if ((sd5e < 0.0120000001))
{
f_cuciCalzone(sd56, (sd5d.x * 1000.0), sd5f, sd5a, sd5b);
}
float sd76 = ((sd75 * exp((((-sd5e) * sd5e) / 0.000449999992))) * smoothstep(0.689999998, 0.74000001, sd5f));
(sd56 *= (1.0 - (0.419999987 * sd76)));
(sc9c *= (1.0 - (0.349999994 * sd76)));
}
{
float sd77 = ((sd75 * exp((((-((sd5f - 0.639999986) + (0.100000001 * (sd5e - 0.100000001)))) * ((sd5f - 0.639999986) + (0.100000001 * (sd5e - 0.100000001)))) / 0.000150000007))) * smoothstep(2.0, 2.5999999, sd64));
(sd56 *= (1.0 - (0.200000003 * sd77)));
}
float sd78 = f_onde(vec2_ctor(((sd63 * 2.0999999) + (sd5d.x * 9.0)), (sd5f * 9.0)));
float sd79 = (((sd5f + (0.0199999996 * sin(((sd63 * 1.70000005) + (sd78 * 4.0))))) + (0.0160000008 * sd78)) * 1.0);
float sd7a = (((pow((0.5 + (0.5 * sin(((sd79 * 104.0) + (sd78 * 2.5999999))))), 1.70000005) * smoothstep(0.215000004, 0.254999995, sd5f)) * smoothstep(0.38499999, 0.289999992, sd5f)) * smoothstep(0.25, 0.600000024, (f_onde(vec2_ctor(((sd63 * 1.29999995) + 3.0), (sd5f * 26.0))) + (0.25 * sd6a))));
float sd7b = (((pow((0.5 + (0.5 * sin((((sd5f + (((0.100000001 * abs((sd63 - (3.1400001 * sign(sd63))))) * sd62) * sign((sd5f - 0.485000014)))) * 118.0) + (sd78 * 1.60000002))))), 1.79999995) * smoothstep(0.0850000009, 0.00999999978, abs((sd5f - 0.485000014)))) * sd6a) * sd74);
float sd7c = ((((pow((0.5 + (0.5 * sin((((sd5f - (sd5e * 1.10000002)) * 92.0) + (sd78 * 2.20000005))))), 1.89999998) * smoothstep(0.644999981, 0.699999988, sd5f)) * smoothstep(0.800000012, 0.75, sd5f)) * sd69) * smoothstep(0.170000002, 0.100000001, sd5e));
float s1501 = (0.5 + (0.5 * sin(((atan_emu((sd5e - 0.0120000001), (sd5f - 0.689999998)) * 9.0) + (sd78 * 1.60000002)))));
float sd7d = ((((s1501 * s1501) * smoothstep(1.89999998, 2.5, sd64)) * smoothstep(0.159999996, 0.0500000007, length(vec2_ctor(sd5e, (sd5f - 0.699999988))))) * sd75);
float sd7e = ((((sd7d * 0.699999988) + (sd7a * 0.800000012)) + sd7b) + (sd7c * 0.800000012));
float sd7f = (1.0 - smoothstep(4.0, 14.0, sd5a));
(sc9f += ((sd7e * 0.00209999993) * sd5b));
float s1396 = {0};
if (((((sd7a + sd7b) + sd7c) + sd7d) > 0.0199999996))
{
(s1396 = 1.0);
}
else
{
(s1396 = 0.0);
}
(sd56 *= (1.0 + (((0.109999999 * sd7e) - ((0.0549999997 * s1396) * smoothstep(0.300000012, 0.0, sd7e))) * sd7f)));
float sd80 = (max((exp(((-dot(vec2_ctor((sd63 * sd62), (sd5f - 0.5)), vec2_ctor((sd63 * sd62), (sd5f - 0.5)))) / 0.00319999992)) * step(sd64, 1.39999998)), ((exp((((-(sd5f - 0.74000001)) * (sd5f - 0.74000001)) / 0.00359999994)) * sd6a) * 0.800000012)) * (0.400000006 + (0.600000024 * sd5c)));
(sd56 = lerp(sd56, ((sd56 * 1.17999995) + 0.00800000038), (sd80 * 0.550000012)));
(sc9a = clamp((sc9a - (0.0900000036 * sd80)), 0.550000012, 0.949999988));
}
void f_stampaNeve_int(inout float3 sd82, in float3 sd83, in float3 sd84, in float3 sd85, in int sd86, in bool sd87, in float sd88, in float sd89, in float sd8a, in float sd8b, in float sd8c, in float sd8d, in float sd8e, in float sd8f, in float sd90)
{
float3 sd91 = _uvRest;
float sd92 = dot(sd82, float3(0.300000012, 0.550000012, 0.150000006));
float3 s1397 = {0, 0, 0};
if ((sd92 < 0.0399999991))
{
(s1397 = ((sd82 * 1.89999998) + 0.0140000004));
}
else
{
(s1397 = (sd82 * 0.660000026));
}
float3 sd93 = s1397;
float sd94 = atan_emu(sd91.x, (sd91.z + 0.00999999978));
if ((sd86 == 0))
{
float2 s1398 = {0, 0};
if (sd87)
{
(s1398 = vec2_ctor((sd91.z * 1.5), ((sd91.y - abs(sd91.x)) * 0.800000012)));
}
else
{
(s1398 = vec2_ctor((sd94 * 0.170000002), sd91.y));
}
float2 sd95 = (s1398 * 11.0);
(sd95 += (0.600000024 * vec2_ctor(f_onde((sd95 * 0.600000024)), f_onde(((sd95 * 0.600000024) + 5.0)))));
float2 sd96 = floor(sd95);
float2 sd97 = frac(sd95);
bool sd98 = (f_caso(sd96) > 0.5);
float s1399 = {0};
if (sd98)
{
(s1399 = step(sd97.x, sd97.y));
}
else
{
(s1399 = (2.0 + step((1.0 - sd97.x), sd97.y)));
}
float sd99 = f_caso((sd96 + (s1399 * 17.0)));
(sd82 = lerp(sd82, sd93, (step(0.449999988, sd99) * 0.800000012)));
(sd82 = lerp(sd82, sd84, (step(0.860000014, sd99) * 0.899999976)));
}
if ((sd86 == 1))
{
{ for(int sd9a = {0}; (sd9a < 3); (sd9a++))
{
float sd9b = ((sd88 + 0.075000003) + (0.0340000018 * float_ctor_int(sd9a)));
float3 s139a = {0, 0, 0};
if ((sd9a == 1))
{
(s139a = sd85);
}
else
{
(s139a = sd84);
}
(sd82 = lerp(sd82, s139a, smoothstep(sd8e, (-sd8e), (abs(sd9b) - 0.0125000002))));
}
}
}
bool s139b = (sd86 == 2);
if (s139b)
{
(s139b = (!sd87));
}
if (s139b)
{
float sd9c = ((abs((frac((sd94 * 3.20000005)) - 0.5)) * 0.100000001) - 0.0250000004);
float sd9d = ((sd89 - 0.075000003) + sd9c);
(sd82 = lerp(sd82, sd83, ((smoothstep(sd8e, (-sd8e), (abs(sd9d) - 0.0170000009)) * step(0.0, sd89)) * step(sd8a, 0.0))));
(sd82 = lerp(sd82, sd85, ((smoothstep(sd8e, (-sd8e), (abs((sd9d + 0.0399999991)) - 0.00700000022)) * step(0.0, sd89)) * step(sd8a, 0.0))));
}
bool s139c = (sd86 == 3);
if (s139c)
{
(s139c = (!sd87));
}
if (s139c)
{
float sd9e = ((f_onde(vec2_ctor(((sd91.z * 13.0) + (sd91.x * 9.0)), (sd91.y * 11.0))) * 0.699999988) + (f_onde(vec2_ctor((sd91.z * 31.0), (sd91.y * 27.0))) * 0.300000012));
float sd9f = frac((sd9e * 9.0));
float sda0 = max((fwidth((sd9e * 9.0)) * exp2(_uuScarto)), 0.0199999996);
(sd82 = lerp(sd82, lerp(sd82, sd85, 0.550000012), ((smoothstep((0.100000001 + sda0), 0.100000001, min(sd9f, (1.0 - sd9f))) * step(-0.0199999996, sd8d)) * (1.0 - smoothstep(0.300000012, 0.899999976, sda0)))));
}
if ((sd86 == 5))
{
float s139d = {0};
if (sd87)
{
(s139d = (sd91.y - abs(sd91.x)));
}
else
{
(s139d = (sd91.y + (0.550000012 * abs(sd91.x))));
}
float sda1 = frac((s139d * 15.0));
float sda2 = (((fwidth(sd91.y) * exp2(_uuScarto)) * 15.0) + 0.00999999978);
float sda3 = (smoothstep((0.5 + sda2), (0.5 - sda2), sda1) * smoothstep(0.0, sda2, sda1));
if (sd87)
{
(sd82 = lerp(sd82, sd93, (sda3 * 0.550000012)));
}
else
{
(sd82 = lerp(sd82, sd84, ((sda3 * step(0.0, sd89)) * step(sd8a, 0.0))));
}
}
bool s139f = (sd86 == 6);
if (s139f)
{
(s139f = (!sd87));
}
bool s139e = s139f;
if (s139e)
{
(s139e = (sd88 < -0.0500000007));
}
if (s139e)
{
float2 sda4 = (vec2_ctor(((sd94 * 0.155000001) + sd91.y), ((sd94 * 0.155000001) - sd91.y)) * 17.0);
float2 sda5 = abs((frac(sda4) - 0.5));
float sda6 = (0.5 - max(sda5.x, sda5.y));
float sda7 = max((sd90 * 0.0170000009), 0.0120000001);
float sda8 = smoothstep((0.0500000007 + sda7), 0.00999999978, sda6);
(sd82 *= (1.0 - ((0.300000012 * sda8) * (1.0 - smoothstep(0.0500000007, 0.200000003, sda7)))));
(sc9f += ((0.00159999996 * smoothstep(0.0, 0.300000012, sda6)) * sd8f));
}
}
void f_giaccaNeve_int(inout float3 sdaa, in float3 sdab, in float3 sdac, in float3 sdad, in int sdae, in bool sdaf, in bool sdb0, in float sdb1, in float sdb2, in float sdb3, in float sdb4, in float sdb5)
{
bool sdb6 = (_uvUvp.y > 0.644999981);
float s13a0 = {0};
if (sdb6)
{
(s13a0 = ((_uvUvp.y - 0.671999991) * 3.32200003));
}
else
{
(s13a0 = ((_uvUvp.y - 0.0270000007) * 1.676));
}
float sdb7 = s13a0;
float sdb8 = (1.0 - (4.0 * abs((frac((_uvUvp.x + 0.25)) - 0.5))));
float sdb9 = (1.0 - abs(sdb8));
float sdba = (sdb9 * sdb9);
float sdbb = abs(_uvRest.x);
float sdbc = dot(vec3_ctor((sdbb - 0.209999993), (_uvRest.y - 1.42799997), _uvRest.z), float3(0.691999972, -0.699999988, 0.148000002));
bool sdbd = (sdae > 6);
if (sdbd)
{
(sdae -= 7);
}
bool s13a1 = (sdae == 2);
if ((!s13a1))
{
(s13a1 = (sdae == 5));
}
bool sdbe = s13a1;
float s13a2 = {0};
if (sdbe)
{
(s13a2 = ((sdbb - 0.129999995) + (0.579999983 * (_uvRest.y - 1.41999996))));
}
else
{
(s13a2 = ((_uvRest.y - 1.38300002) + (0.419999987 * sdbb)));
}
float sdbf = s13a2;
float sdc0 = (min(sdbf, (0.136999995 - sdbc)) * 1.45000005);
float s13a3 = {0};
if (sdb6)
{
(s13a3 = (0.870000005 - sdb7));
}
else
{
(s13a3 = (sdb7 - 0.0850000009));
}
float sdc1 = s13a3;
float sdc2 = max(0.000199999995, ((fwidth(sdc0) * exp2(_uuScarto)) * 0.550000012));
float sdc3 = smoothstep((-sdc2), sdc2, sdc0);
float sdc4 = (1.0 - smoothstep((-sdc2), sdc2, sdc1));
float sdc5 = min(abs(sdc0), abs(sdc1));
float3 sdc6 = sdab;
float sdc7 = (smoothstep((-sdc2), sdc2, (sdc0 + 0.0430000015)) - sdc3);
if ((sdae >= 0))
{
float s13a4 = {0};
if (sdb6)
{
(s13a4 = sdc0);
}
else
{
(s13a4 = ((sdb7 - 0.495000005) + (0.101999998 * sdba)));
}
float sdc8 = s13a4;
float s13a5 = {0};
if (sdb6)
{
(s13a5 = ((0.600000024 - sdb7) + (0.0659999996 * sdb8)));
}
else
{
(s13a5 = ((sdb7 - 0.660000026) + (0.129999995 * sdba)));
}
float sdc9 = s13a5;
bool s13a7 = sdbd;
if (s13a7)
{
(s13a7 = (sdae == 4));
}
bool s13a6 = s13a7;
if (s13a6)
{
(s13a6 = (!sdb6));
}
if (s13a6)
{
float sdca = (((abs(_uvRest.x) * 15.0) + (step(0.0, (-_uvRest.z)) * 7.0)) + (step(0.0, _uvRest.x) * 3.0));
(sdc9 -= ((smoothstep(0.0, 0.119999997, sdb9) * smoothstep(0.720000029, 0.5, sdb9)) * ((0.0850000009 * (0.5 - (abs((frac(sdca) - 0.5)) * (1.0 + (0.5 * f_caso(vec2_ctor(floor(sdca), 3.0))))))) + (0.0299999993 * (0.5 - abs((frac(((sdca * 2.70000005) + 0.300000012)) - 0.5)))))));
}
float sdcb = smoothstep((-sdc2), sdc2, sdc8);
float sdcc = smoothstep((-sdc2), sdc2, sdc9);
float sdcd = (((sdb9 - 0.600000024) + (0.140000001 * abs((sdb7 - 0.379999995)))) - (0.0920000002 * smoothstep(0.150000006, 0.550000012, sdb7)));
(sdcd -= (0.899999976 * smoothstep(0.660000026, 0.800000012, sdb7)));
float sdce = smoothstep((-sdc2), sdc2, sdcd);
if ((sdae == 1))
{
(sdc6 = lerp(lerp(sdab, sdad, sdc7), sdac, sdc3));
}
if ((sdae == 2))
{
float3 s13a8 = {0, 0, 0};
if (sdb6)
{
(s13a8 = sdab);
}
else
{
(s13a8 = lerp(lerp(sdab, sdac, sdcb), lerp(sdab, sdad, ((1.0 - sdce) * ((1.0 - sdc3) - sdc7))), sdcc));
}
(sdc6 = s13a8);
}
if ((sdae == 3))
{
float s13a9 = {0};
if (sdb6)
{
(s13a9 = sdc3);
}
else
{
(s13a9 = max(sdc3, sdce));
}
(sdc6 = lerp(sdab, sdac, s13a9));
}
if ((sdae == 4))
{
(sdc6 = lerp(sdac, sdab, sdcc));
}
if ((sdae == 5))
{
float3 s13aa = {0, 0, 0};
if (sdb6)
{
(s13aa = sdab);
}
else
{
(s13aa = lerp(lerp(sdac, sdad, sdcb), sdab, sdcc));
}
(sdc6 = s13aa);
}
if ((sdae == 6))
{
(sdc6 = lerp(sdab, sdad, sdc7));
}
if (sdbd)
{
f_stampaNeve_int(sdc6, sdab, sdac, sdad, sdae, sdb6, sdc0, sdc8, sdc9, sdb9, sdb7, sdcd, sdc2, sdb2, sdb1);
}
bool s13ab = (!sdb6);
if (s13ab)
{
bool s13ad = (sdae == 2);
if ((!s13ad))
{
bool s13ae = (sdae == 4);
if (s13ae)
{
(s13ae = (!sdbd));
}
(s13ad = s13ae);
}
bool s13ac = s13ad;
if ((!s13ac))
{
(s13ac = (sdae == 5));
}
(s13ab = s13ac);
}
if (s13ab)
{
float s13af = {0};
if ((sdae == 4))
{
(s13af = abs(sdc9));
}
else
{
(s13af = min(abs(sdc8), abs(sdc9)));
}
(sdc5 = min(sdc5, s13af));
}
bool s13b0 = (sdae == 1);
if ((!s13b0))
{
(s13b0 = (sdae == 6));
}
if (s13b0)
{
(sdc5 = min(sdc5, abs((sdc0 + 0.0430000015))));
}
float3 s13b1 = {0, 0, 0};
bool s13b2 = sdb6;
if (s13b2)
{
bool s13b3 = (sdae == 1);
if ((!s13b3))
{
(s13b3 = (sdae == 3));
}
(s13b2 = s13b3);
}
if (s13b2)
{
(s13b1 = sdac);
}
else
{
(s13b1 = sdab);
}
float3 sdcf = s13b1;
float3 s13b4 = {0, 0, 0};
bool s13b5 = (sdae == 4);
if (s13b5)
{
(s13b5 = (!sdb6));
}
if (s13b5)
{
(s13b4 = sdac);
}
else
{
float s13b6 = {0};
if (sdb6)
{
(s13b6 = 0.5);
}
else
{
(s13b6 = 0.550000012);
}
(s13b4 = (sdcf * s13b6));
}
(sdc6 = lerp(sdc6, s13b4, sdc4));
float s13b7 = {0};
if (sdb6)
{
(s13b7 = ((sdb7 - 0.564999998) + (0.108000003 * sdb8)));
}
else
{
(s13b7 = (sdcd - 0.0939999968));
}
float sdd0 = s13b7;
float sdd1 = (smoothstep((-sdc2), sdc2, sdd0) * (1.0 - sdc4));
float sdd2 = (1.0 - smoothstep((0.0130000003 - sdc2), (0.0130000003 + sdc2), abs((sdd0 + 0.0250000004))));
float3 sdd3 = lerp((sdc6 * 0.349999994), float3(0.0120000001, 0.0189999994, 0.0320000015), 0.419999987);
float3 s13b8 = {0, 0, 0};
if ((sdae == 0))
{
(s13b8 = sdab);
}
else
{
float3 s13b9 = {0, 0, 0};
if ((sdae == 3))
{
(s13b9 = sdac);
}
else
{
(s13b9 = sdad);
}
(s13b8 = s13b9);
}
float3 sdd4 = s13b8;
if (sdb6)
{
(sdc6 = lerp(sdc6, sdd3, (sdd1 * 0.899999976)));
(sdc6 = lerp(sdc6, sdd4, (sdd2 * 0.910000026)));
}
else
{
(sdc6 = lerp(sdc6, sdd3, (sdd1 * 0.74000001)));
(sdc6 = lerp(sdc6, sdd4, (((sdd2 * 0.620000005) * (1.0 - sdc3)) * (1.0 - sdc4))));
}
if (sdbe)
{
float sdd5 = smoothstep((-sdc2), sdc2, (sdc0 + 0.0340000018));
float3 s13ba = {0, 0, 0};
if ((sdae == 5))
{
(s13ba = sdad);
}
else
{
(s13ba = sdab);
}
(sdc6 = lerp(sdc6, lerp(s13ba, sdac, sdc3), sdd5));
(sdc5 = min(sdc5, abs((sdc0 + 0.0340000018))));
}
(sdc5 = min(sdc5, abs(sdd0)));
(sdaa = lerp(sdc6, sdaa, sdb5));
}
float s13bb = {0};
if (sdb6)
{
(s13bb = 570.0);
}
else
{
(s13bb = 745.0);
}
float sdd6 = (sdc5 * s13bb);
float s13bc = {0};
if (sdb6)
{
(s13bc = 840.0);
}
else
{
(s13bc = 1280.0);
}
float sdd7 = (_uvUvp.x * s13bc);
float sdd8 = (1.0 - smoothstep(0.850000024, 2.0999999, sdb1));
float sdd9 = (1.0 - smoothstep(0.349999994, (2.79999995 + (sdb1 * 0.379999995)), sdd6));
float sdda = min(abs((sdd6 - 3.0)), abs((sdd6 - 7.5)));
float sddb = (1.0 - smoothstep(0.280000001, 1.29999995, sdda));
float sddc = ((sddb * (1.0 - smoothstep(0.180000007, 0.389999986, abs((frac((sdd7 / 3.5999999)) - 0.5))))) * sdd8);
float sddd = ((1.0 - smoothstep(2.0, 11.0, sdb1)) * (1.0 - sdb5));
float s13bd = {0};
if (sdb6)
{
(s13bd = 0.0);
}
else
{
(s13bd = (smoothstep(0.720000029, 0.954999983, sdb9) * (1.0 - smoothstep(0.639999986, 0.74000001, sdb7))));
}
float sdde = max(sdc4, s13bd);
float sddf = ((sdc4 * abs((frac((sdd7 / 3.79999995)) - 0.5))) * sdd8);
float sde0 = ((((0.000339999999 * sddc) - (0.000560000015 * sdd9)) - ((0.000220000002 * sddb) * sdd8)) + (0.000390000001 * sddf));
(sc9f += ((sde0 * sddd) * sdb2));
(sc9c *= (1.0 - ((0.25999999 * sdd9) * sddd)));
(sdaa *= ((1.0 - (0.0700000003 * sdde)) - (sddd * (((0.25 * sdd9) + ((0.119999997 * sddb) * sdd8)) + (0.25 * sddf)))));
(sdaa = lerp(sdaa, min(float3(0.839999974, 0.839999974, 0.839999974), ((sdaa * 1.49000001) + 0.0460000001)), ((sddc * 0.769999981) * sddd)));
float s13be = {0};
if (sdaf)
{
(s13be = 0.785000026);
}
else
{
float s13bf = {0};
if (sdb0)
{
(s13bf = 0.833999991);
}
else
{
(s13bf = 0.875999987);
}
(s13be = s13bf);
}
float sde1 = s13be;
float sde2 = lerp(0.5, sdb3, (1.0 - smoothstep(0.649999976, 3.0, sdb1)));
float sde3 = ((sdb4 - 0.5) * (1.0 - smoothstep(3.0, 11.0, sdb1)));
(sc9a = clamp((((sde1 + (0.0799999982 * sdde)) + (0.0759999976 * (sde2 - 0.5))) - (0.0820000023 * sde3)), 0.649999976, 0.949999988));
float s13c0 = {0};
if (sdaf)
{
(s13c0 = 0.159999996);
}
else
{
float s13c1 = {0};
if (sdb0)
{
(s13c1 = 0.219999999);
}
else
{
(s13c1 = 0.319999993);
}
(s13c0 = s13c1);
}
(sc9d = s13c0);
float s13c2 = {0};
if (sdaf)
{
(s13c2 = 0.790000021);
}
else
{
(s13c2 = 1.0);
}
(sc99 = s13c2);
float s13c3 = {0};
if (sdaf)
{
(s13c3 = 0.135000005);
}
else
{
(s13c3 = 0.0820000023);
}
(sdaa *= (1.0 + (s13c3 * sde3)));
}
void f_bottoncino(inout float3 sde5, in float2 sde6, in float sde7, in float3 sde8, in float sde9)
{
float sdea = (length(sde6) / sde7);
if ((sdea > 1.60000002))
{
return;
}
float sdeb = max((fwidth(sdea) * exp2(_uuScarto)), 0.0199999996);
float sdec = smoothstep((1.0 + sdeb), (1.0 - sdeb), sdea);
float2 sded = ((abs(sde6) / sde7) - 0.239999995);
(sde5 = lerp((sde5 * (1.0 - (0.300000012 * smoothstep(1.60000002, 1.0, sdea)))), ((sde8 * (0.800000012 + (0.349999994 * smoothstep(0.620000005, 0.800000012, sdea)))) * (1.0 - (0.75 * smoothstep((0.159999996 + sdeb), (0.159999996 - sdeb), length(sded))))), sdec));
(sc9a = lerp(sc9a, 0.340000004, sdec));
(sc99 *= (1.0 - sdec));
(sc9f += ((0.00109999999 * smoothstep(1.04999995, 0.850000024, sdea)) * sde9));
}
void f_camiciaGente_int(inout float3 sdef, in float3 sdf0, in int sdf1, in float sdf2, in float sdf3, in bool sdf4)
{
float3 sdf5 = _uvRest;
float sdf6 = abs(sdf5.x);
float sdf7 = sdf5.y;
float sdf8 = max(0.00039999999, (sdf2 * 0.000600000028));
float sdf9 = ((((sdf6 - 0.209999993) * 0.694999993) - ((sdf7 - 1.42799997) * 0.703000009)) + (sdf5.z * 0.149000004));
bool sdfa = (_uvUvp.y > 0.644999981);
bool s13c4 = (sdf5.z > 0.0);
if (s13c4)
{
(s13c4 = (!sdfa));
}
bool sdfb = s13c4;
if ((sdf1 == 3))
{
if (sdfb)
{
float sdfc = max(max(((sdf6 - 0.125) + ((0.100000001 * smoothstep(1.01999998, 1.13499999, sdf7)) * 0.550000012)), (sdf7 - 1.13499999)), (0.985000014 - sdf7));
if ((abs(sdfc) < 0.0140000004))
{
f_cuciCalzone(sdef, ((-sdfc) * 1000.0), (sdf7 + sdf5.x), sdf2, sdf3);
}
if ((sdfc < 0.0))
{
(sc9f += (0.00120000006 * sdf3));
}
float2 sdfd = vec2_ctor((sdf5.x / 0.0135000004), (sdf7 - 1.245));
float sdfe = floor(sdfd.x);
float sdff = (0.0120000001 + ((0.0850000009 * pow(f_caso(vec2_ctor(sdfe, 3.70000005)), 1.39999998)) * exp((((-sdfe) * sdfe) * 0.0120000001))));
float se00 = step(0.239999995, frac(((sdf7 - 1.245) * 110.0)));
float se01 = ((((step(abs((sdfe + 0.5)), 8.0) * step(0.180000007, frac(sdfd.x))) * step(0.0, sdfd.y)) * step(sdfd.y, sdff)) * lerp(se00, 0.75999999, smoothstep(2.0, 5.0, sdf2)));
(sdef = lerp(sdef, lerp(sdf0, float3(0.850000024, 0.850000024, 0.850000024), (0.550000012 * smoothstep(0.0, 0.0900000036, sdfd.y))), (se01 * 0.920000017)));
(sc9a = lerp(sc9a, 0.479999989, se01));
float se02 = abs(((sdf6 - 0.0280000009) - ((0.00999999978 * sin(((sdf7 * 60.0) + (sdf5.x * 40.0)))) * 0.400000006)));
float se03 = ((smoothstep((0.0027999999 + sdf8), (0.0027999999 - sdf8), se02) * step((1.33500004 + (0.0199999996 * step(0.0, sdf5.x))), sdf7)) * step(sdf7, 1.47000003));
(sdef = lerp(sdef, (float3(0.620000005, 0.620000005, 0.620000005) * (0.600000024 + (0.400000006 * step(0.5, frac((sdf7 * 260.0)))))), se03));
(sc9f += ((0.00139999995 * se03) * sdf3));
}
return;
}
float3 se04 = sdef;
bool se05 = (sdf1 == 2);
float se06 = sin(((_uvUvp.x + _uvUvp.y) * 8000.0));
(sc9f += (((4.99999987e-05 * se06) * sdf3) * (1.0 - smoothstep(0.200000003, 0.600000024, sdf2))));
if (sdfb)
{
float se07 = max((((1.39199996 + ((0.620000005 * abs((sdf6 - 0.0520000011))) * step(0.0520000011, sdf6))) + (1.25 * max(0.0, (0.0520000011 - sdf6)))) - sdf7), (0.00400000019 - sdf6));
float se08 = smoothstep(sdf8, (-sdf8), se07);
if ((se08 < 0.5))
{
if ((abs((sdf6 - 0.0160000008)) < 0.00899999961))
{
f_cuciCalzone(sdef, (((0.0160000008 - sdf6) * 1000.0) + 2.0), sdf7, sdf2, sdf3);
}
(sc9f += ((0.000600000028 * smoothstep(0.0164999999, 0.0149999997, sdf6)) * sdf3));
float se09 = ((sdf7 - 1.35500002) / 0.0780000016);
float se0a = floor((se09 + 0.5));
if ((se0a <= 0.0))
{
f_bottoncino(sdef, vec2_ctor(sdf5.x, ((se09 - se0a) * 0.0780000016)), 0.0055999998, float3(0.74000001, 0.720000029, 0.660000026), sdf3);
}
}
bool s13c5 = (!se05);
if (s13c5)
{
(s13c5 = (!sdf4));
}
if (s13c5)
{
float2 se0b = vec2_ctor((sdf6 - 0.0879999995), (sdf7 - 1.26199996));
float se0c = max((abs(se0b.x) - 0.0460000001), max((se0b.y - 0.0520000011), ((-0.0520000011 - se0b.y) + ((0.00999999978 * abs(se0b.x)) / 0.0460000001))));
float se0d = (sdf7 - (1.29200006 - (0.0120000001 * (1.0 - (abs(se0b.x) / 0.0460000001)))));
if ((abs(se0c) < 0.0120000001))
{
f_cuciCalzone(sdef, ((-se0c) * 1000.0), (se0b.x + se0b.y), sdf2, sdf3);
}
if ((se0c < 0.0))
{
(sc9f += (0.000699999975 * sdf3));
if ((abs(se0d) < 0.00999999978))
{
f_cuciCalzone(sdef, (se0d * 1000.0), se0b.x, sdf2, sdf3);
}
f_bottoncino(sdef, (se0b - float2(0.0, 0.0370000005)), 0.00499999989, float3(0.74000001, 0.720000029, 0.660000026), sdf3);
}
}
(sdef = lerp((sdef * (1.0 - ((0.419999987 * smoothstep(0.0130000003, 0.0, se07)) * (1.0 - se08)))), (se04 * 1.05999994), se08));
if ((abs(se07) < 0.00999999978))
{
f_cuciCalzone(sdef, ((-se07) * 1000.0), (sdf5.x + sdf7), sdf2, sdf3);
}
(sc9f += ((0.00159999996 * se08) * sdf3));
}
else
{
bool s13c6 = (!sdfa);
if (s13c6)
{
(s13c6 = (abs((sdf7 - 1.39199996)) < 0.0120000001));
}
if (s13c6)
{
f_cuciCalzone(sdef, ((1.39199996 - sdf7) * 1000.0), sdf5.x, sdf2, sdf3);
}
}
if (sdfa)
{
if ((abs((sdf9 - 0.425000012)) < 0.0120000001))
{
f_cuciCalzone(sdef, ((sdf9 - 0.425000012) * 1000.0), sdf5.z, sdf2, sdf3);
}
if ((sdf9 > 0.425000012))
{
(sc9f += (0.000899999985 * sdf3));
}
}
bool s13c7 = se05;
if (s13c7)
{
(s13c7 = (!sdfa));
}
if (s13c7)
{
float se0e = (sdf6 - max(0.0, ((sdf7 - 1.16499996) * 0.419999987)));
float se0f = (lerp(0.178000003, 0.128000006, smoothstep(1.22000003, 1.44000006, sdf7)) - sdf6);
float s13c8 = {0};
if (sdfb)
{
(s13c8 = min((se0e + ((0.000500000024 * step(sdf7, 1.16499996)) * 40.0)), se0f));
}
else
{
(s13c8 = se0f);
}
float se10 = s13c8;
float se11 = smoothstep((-sdf8), sdf8, se10);
if ((sdf7 < 1.16499996))
{
(se10 = se0f);
(se11 = smoothstep((-sdf8), sdf8, se10));
}
float se12 = (abs((frac(((sdf6 + sdf7) * 95.0)) - 0.5)) * 2.0);
float se13 = (1.0 - smoothstep(1.5, 4.0, sdf2));
float s13c9 = {0};
if (sdfb)
{
(s13c9 = ((0.860000014 + (0.219999999 * lerp(0.5, se12, se13))) + (0.159999996 * f_onde((sdf5.xy * 300.0)))));
}
else
{
(s13c9 = 0.720000029);
}
float3 se14 = (sdf0 * s13c9);
(sdef = lerp((sdef * (1.0 - ((0.280000001 * smoothstep(-0.00999999978, 0.0, se10)) * (1.0 - se11)))), se14, se11));
float s13ca = {0};
if (sdfb)
{
(s13ca = ((9.99999975e-05 * se12) * se11));
}
else
{
(s13ca = 0.0);
}
(sc9f += (((0.00209999993 * se11) + s13ca) * sdf3));
float s13cb = {0};
if (sdfb)
{
(s13cb = 0.899999976);
}
else
{
(s13cb = 0.5);
}
(sc9a = lerp(sc9a, s13cb, se11));
if ((se11 > 0.5))
{
if ((se10 < 0.0120000001))
{
f_cuciCalzone(sdef, (se10 * 1000.0), sdf7, sdf2, sdf3);
}
if (sdfb)
{
bool s13cd = (sdf7 < 1.16499996);
if (s13cd)
{
(s13cd = (sdf5.x > -0.00400000019));
}
bool s13cc = s13cd;
if (s13cc)
{
(s13cc = (sdf5.x < 0.0120000001));
}
if (s13cc)
{
f_cuciCalzone(sdef, ((sdf5.x - 0.00200000009) * -1000.0), sdf7, sdf2, sdf3);
}
float se15 = ((sdf7 - 1.13999999) / 0.0480000004);
float se16 = floor((se15 + 0.5));
if ((se16 <= 0.0))
{
f_bottoncino(sdef, vec2_ctor((sdf5.x + 0.00600000005), ((se15 - se16) * 0.0480000004)), 0.00680000009, float3(0.460000008, 0.400000006, 0.300000012), sdf3);
}
float se17 = ((sdf7 - 1.07500005) - (0.159999996 * (sdf6 - 0.0900000036)));
float se18 = (abs((sdf6 - 0.0920000002)) - 0.0359999985);
float se19 = max(se18, (abs(se17) - 0.00650000013));
(sdef = lerp(sdef, ((sdf0 * 1.70000005) + 0.0120000001), smoothstep(sdf8, (-sdf8), se19)));
(sdef *= (1.0 - (0.5 * smoothstep((0.00219999999 + sdf8), 0.00079999998, abs(se19)))));
(sc9f += ((0.00079999998 * smoothstep(sdf8, (-sdf8), se19)) * sdf3));
if ((sdf5.x > 0.0))
{
float2 se1a = (vec2_ctor((sdf6 - 0.0939999968), (sdf7 - 1.09599996)) / float2(0.0149999997, 0.0140000004));
float se1b = max(((abs(se1a.x) - 1.0) + (0.349999994 * se1a.y)), max((-se1a.y), ((se1a.y - 1.0) + (0.5 * abs(sin((se1a.x * 5.0)))))));
(sdef = lerp(sdef, float3(0.720000029, 0.699999988, 0.660000026), smoothstep(0.0599999987, -0.0599999987, se1b)));
}
}
else
{
float se1c = abs((sdf7 - 1.09500003));
(sdef = lerp(sdef, (sdf0 * 1.04999995), smoothstep((0.0130000003 + sdf8), (0.0130000003 - sdf8), se1c)));
if ((abs((se1c - 0.0130000003)) < 0.00800000038))
{
f_cuciCalzone(sdef, ((0.0130000003 - se1c) * 1000.0), sdf5.x, sdf2, sdf3);
}
float se1d = max((abs((sdf6 - 0.0)) - 0.0140000004), (abs(se1c) - 0.0170000009));
(sdef = lerp(sdef, float3(0.400000006, 0.360000014, 0.280000001), smoothstep(sdf8, (-sdf8), (abs(se1d) - 0.00219999999))));
}
}
if (sdfb)
{
float2 se1e = vec2_ctor(sdf6, (sdf7 - 1.39999998));
float se1f = max((sdf6 - 0.0500000007), ((abs(se1e.y) - 0.00700000022) - (0.300000012 * sdf6)));
float se20 = smoothstep(sdf8, (-sdf8), se1f);
float3 se21 = (float3(0.300000012, 0.0219999999, 0.0350000001) * (0.75 + (0.5 * smoothstep(0.0, 0.0500000007, sdf6))));
(sdef = lerp(sdef, lerp(se21, (se21 * 0.550000012), smoothstep(0.00899999961, 0.00600000005, sdf6)), se20));
(sc9f += ((0.00319999992 * se20) * sdf3));
(sc9a = lerp(sc9a, 0.460000008, se20));
}
}
}
void f_cuoioGente(inout float3 se23, in float se24, in float se25)
{
float3 se26 = _uvRest;
float3 se27 = {0.5, 0.430000007, 0.25};
float se28 = abs(se26.x);
float se29 = se26.y;
float se2a = max(0.00039999999, (se24 * 0.000600000028));
float se2b = (se26.z + 0.00400000019);
FLATTEN if ((se26.z > 0.0))
{
float se2d = max((se28 - 0.0719999969), (0.845000029 - se29));
bool s13ce = (abs(se2d) < 0.0120000001);
if (s13ce)
{
(s13ce = (se29 < 0.964999974));
}
if (s13ce)
{
f_cuciCalzone(se23, (se2d * -1000.0), (se29 + se26.x), se24, se25);
}
bool s13cf = (se2d < 0.0);
if (s13cf)
{
(s13cf = (se29 < 0.964999974));
}
if (s13cf)
{
(sc9f += (0.00120000006 * se25));
}
{LOOP for(int se2e = {0}; (se2e < 2); (se2e++))
{
float s13d0 = {0};
if ((se2e == 0))
{
(s13d0 = 0.948000014);
}
else
{
(s13d0 = 0.861999989);
}
f_bottoncino(se23, vec2_ctor((se28 - 0.0599999987), (se29 - s13d0)), 0.00779999979, float3(0.360000014, 0.270000011, 0.170000002), se25);
}
}
{ for(int se2f = {0}; (se2f < 2); (se2f++))
{
float2 s13d1 = {0, 0};
if ((se2f == 0))
{
(s13d1 = vec2_ctor(se28, (se29 - 0.90200001)));
}
else
{
(s13d1 = vec2_ctor((se28 - 0.108000003), (se29 - 0.800000012)));
}
float2 se30 = s13d1;
float se31 = length(se30);
float se32 = atan_emu(se30.y, se30.x);
float se33 = (se31 - (0.0209999997 * (0.519999981 + (0.479999989 * abs(cos((se32 * 3.0)))))));
float se34 = (smoothstep(se2a, (-se2a), se33) * (0.720000029 + ((0.280000001 * step(0.5, frac((se31 * 420.0)))) * (1.0 - smoothstep(1.0, 3.0, se24)))));
float2 se35 = vec2_ctor((abs(se30.x) - 0.0379999988), ((se30.y + (0.100000001 * abs(se30.x))) - 0.00400000019));
float se36 = min((abs(se35.y) - 0.00120000006), (length(vec2_ctor((mod_emu((se35.x + 0.00600000005), 0.0120000001) - 0.00600000005), (abs(se35.y) - 0.00549999997))) - 0.00319999992));
(se34 = max(se34, (smoothstep(se2a, (-se2a), max(se36, (abs(se35.x) - 0.0170000009))) * float_ctor((se2f == 0)))));
(se23 = lerp(se23, se27, (se34 * 0.850000024)));
(se23 = lerp(se23, float3(0.449999988, 0.280000001, 0.0399999991), smoothstep((0.00549999997 + se2a), (0.00549999997 - se2a), se31)));
(sc9f += ((0.00079999998 * se34) * se25));
}
}
}
if ((se28 > 0.100000001))
{
float se37 = abs(se2b);
bool s13d2 = (se37 < 0.0120000001);
if (s13d2)
{
(s13d2 = (se29 > 0.560000002));
}
if (s13d2)
{
f_cuciCalzone(se23, (se2b * 1000.0), se29, se24, se25);
}
float se38 = ((se29 - 0.5) / 0.0130000003);
float se39 = ((step(0.0, se38) * step(se38, 6.0)) * step(se37, 0.0109999999));
float se3a = abs((((abs((frac(se38) - 0.5)) * 2.0) * 0.0109999999) - se37));
(se23 = lerp(se23, (se27 * 1.10000002), (se39 * smoothstep((0.00139999995 + se2a), (0.00139999995 - se2a), se3a))));
(sc9f += (((0.00079999998 * se39) * smoothstep(0.00200000009, 0.00079999998, se3a)) * se25));
}
float se3b = smoothstep(0.449999988, 0.800000012, f_onde(((se26.xy * 14.0) + (se26.z * 9.0))));
(sc9a = clamp((sc9a - (0.159999996 * se3b)), 0.379999995, 0.949999988));
(se23 *= (0.930000007 + (0.159999996 * se3b)));
}
float3 f_mimeticaGente(in float3 se3d, in float3 se3e)
{
float3 se3f = _uvRest;
float2 se40 = vec2_ctor(((atan_emu(se3f.x, (se3f.z + 0.00999999978)) * 0.170000002) + (se3f.x * 0.5)), se3f.y);
float se41 = (f_onde((se40 * 90.0)) * 0.100000001);
float se42 = (f_onde((se40 * float2(13.0, 19.0))) + se41);
float se43 = (f_onde(((se40 * float2(17.0, 24.0)) + 31.0)) + se41);
float se44 = (f_onde(((se40 * float2(24.0, 33.0)) + 73.0)) + se41);
float3 se45 = se3d;
(se45 = lerp(se45, ((se3d * 1.75) + float3(0.0299999993, 0.0260000005, 0.00600000005)), smoothstep(0.620000005, 0.63499999, se43)));
(se45 = lerp(se45, float3(0.0599999987, 0.0419999994, 0.0260000005), smoothstep(0.660000026, 0.675000012, se42)));
return lerp(se45, (se3e * 0.449999988), smoothstep(0.75999999, 0.774999976, se44));
}
void f_divisaGente_int(inout float3 se47, in int se48, in float se49, in float se4a)
{
float3 se4b = _uvRest;
float3 se4c = {0.519999981, 0.550000012, 0.579999983};
float se4d = abs(se4b.x);
float se4e = se4b.y;
float se4f = max(0.00039999999, (se49 * 0.000600000028));
float se50 = ((((se4d - 0.209999993) * 0.694999993) - ((se4e - 1.42799997) * 0.703000009)) + (se4b.z * 0.149000004));
float se51 = (1.0 - smoothstep(2.0, 6.0, se49));
bool se52 = (_uvUvp.y > 0.644999981);
if ((se48 == 0))
{
float se53 = max((abs((se50 - 0.335000008)) - 0.0520000011), (abs((se4b.z + 0.0120000001)) - 0.075000003));
float se54 = max((abs(((se4e - 1.40499997) + (0.25 * (se4d - 0.100000001)))) - 0.0280000009), (abs((se4d - 0.104999997)) - 0.0500000007));
float s13d3 = {0};
if (se52)
{
(s13d3 = (smoothstep(se4f, (-se4f), se53) * step(se4b.z, 0.0199999996)));
}
else
{
float s13d4 = {0};
if ((se4b.z > 0.0))
{
(s13d4 = 0.0);
}
else
{
(s13d4 = smoothstep(se4f, (-se4f), se54));
}
(s13d3 = s13d4);
}
float se55 = s13d3;
float s13d5 = {0};
if (se52)
{
(s13d5 = se50);
}
else
{
(s13d5 = se4e);
}
float se56 = s13d5;
float se57 = (abs((frac((se56 * 72.0)) - 0.5)) * 2.0);
(se47 *= (1.0 - (((se55 * se51) * 0.340000004) * smoothstep(0.720000029, 1.0, se57))));
(sc9f += (((se55 * 0.0013) * (1.0 - (se57 * se57))) * se4a));
bool s13d7 = se52;
if (s13d7)
{
(s13d7 = (abs(se53) < 0.00999999978));
}
bool s13d6 = s13d7;
if (s13d6)
{
(s13d6 = (se4b.z < 0.0199999996));
}
if (s13d6)
{
f_cuciCalzone(se47, ((-se53) * 1000.0), se50, se49, se4a);
}
bool s13d8 = (!se52);
if (s13d8)
{
(s13d8 = (se4b.z > 0.0));
}
if (s13d8)
{
float se58 = max((abs(((se4d - 0.0460000001) - (0.300000012 * (se4e - 1.46200001)))) - 0.00949999969), (abs((se4e - 1.46200001)) - 0.0160000008));
float se59 = smoothstep(se4f, (-se4f), se58);
(se47 = lerp(se47, (se4c * (0.720000029 + ((0.400000006 * step(0.5, frac(((se4e + se4d) * 420.0)))) * se51))), se59));
(sc9b = lerp(sc9b, 0.5, se59));
(sc9a = lerp(sc9a, 0.349999994, se59));
(sc9f += ((0.00120000006 * se59) * se4a));
float2 se5a = vec2_ctor((se4b.x - 0.0879999995), (se4e - 1.31900001));
float se5b = max((abs(se5a.x) - 0.0460000001), (abs(se5a.y) - 0.00850000046));
float se5c = smoothstep(se4f, (-se4f), se5b);
(se47 = lerp(se47, (se47 * 0.449999988), se5c));
float se5d = (((step(0.300000012, frac((se5a.x * 150.0))) * step(0.349999994, f_caso(vec2_ctor(floor((se5a.x * 150.0)), 2.0)))) * step(abs(se5a.y), 0.00419999985)) * step(abs(se5a.x), 0.0359999985));
(se47 = lerp(se47, float3(0.660000026, 0.660000026, 0.660000026), (((se5c * se5d) * 0.800000012) * se51)));
if ((abs(se5b) < 0.00600000005))
{
f_cuciCalzone(se47, ((-se5b) * 1000.0), (se5a.x + se5a.y), se49, se4a);
}
}
}
else
{
float se5e = abs((se4e - 0.335000008));
float se5f = smoothstep((0.0135000004 + se4f), (0.0135000004 - se4f), se5e);
(se47 = lerp(se47, (se4c * (0.860000014 + ((0.219999999 * step(0.5, frac((((se4d + se4b.z) + se4e) * 260.0)))) * se51))), se5f));
(sc9a = lerp(sc9a, 0.360000014, se5f));
(sc99 *= (1.0 - se5f));
if ((abs((se5e - 0.0135000004)) < 0.00800000038))
{
f_cuciCalzone(se47, ((0.0135000004 - se5e) * 1000.0), (se4b.x + se4b.z), se49, se4a);
}
}
}
float f_coperto(in float3 se64, in float se65)
{
float se66 = abs(se64.x);
float se67 = (((se66 - 0.209999993) * 0.694999993) - ((se64.y - 1.42799997) * 0.703000009));
float se68 = (((se66 - 0.209999993) * 0.703000009) + ((se64.y - 1.42799997) * 0.694999993));
bool s13d9 = (se67 > 0.0149999997);
if (s13d9)
{
(s13d9 = (se68 > -0.115000002));
}
bool se69 = s13d9;
bool s13da = se69;
if (s13da)
{
(s13da = (se64.x < 0.0));
}
if (s13da)
{
return (se67 - (0.600000024 * (1.0 - smoothstep(0.0299999993, 0.300000012, se65))));
}
if (se69)
{
return (((0.620000005 * smoothstep(0.460000008, 0.74000001, se65)) - se67) - 0.0199999996);
}
float se6a = atan_emu(se64.x, (-se64.z));
float se6b = max(0.100000001, length(se64.xz));
float se6c = smoothstep(0.860000014, 1.0, se65);
float se6d = ((se64.y - 0.800000012) / 0.720000029);
float se6e = lerp(0.620000005, 0.0, smoothstep((se6d - 0.100000001), (se6d + 0.219999999), (se6c * 1.25)));
float se6f = (3.14159989 - se6e);
if ((se6a < 0.0))
{
return ((se6a + lerp(1.35000002, se6f, smoothstep(0.200000003, 0.419999987, se65))) * se6b);
}
return ((lerp(-0.400000006, se6f, smoothstep(0.300000012, 0.839999974, se65)) - se6a) * se6b);
}
void f_copreVia_int_int(in int se71, in int se72)
{
if ((_uvPortato > 0.5))
{
bool s13db = (_uvCopre.y < 0.999000013);
if (s13db)
{
(s13db = (f_coperto(_uvRest, _uvCopre.y) < (0.00600000005 * sin((_uvRest.y * 60.0)))));
}
if (s13db)
{
discard;
}
return;
}
bool s13e3 = (_uvCopre.y > 0.00999999978);
if (s13e3)
{
(s13e3 = (_uvCopre.w > 0.5));
}
bool s13e2 = s13e3;
if (s13e2)
{
(s13e2 = (se72 != 8));
}
bool s13e1 = s13e2;
if (s13e1)
{
(s13e1 = (se72 != 20));
}
bool s13e0 = s13e1;
if (s13e0)
{
(s13e0 = (se72 != 6));
}
bool s13df = s13e0;
if (s13df)
{
(s13df = (se71 != 3));
}
bool s13de = s13df;
if (s13de)
{
(s13de = (se71 != 12));
}
bool s13dd = s13de;
if (s13dd)
{
bool s13e4 = (_uvChi.x > 24.5);
if (s13e4)
{
(s13e4 = (_uvChi.x < 44.5));
}
(s13dd = (!s13e4));
}
bool s13dc = s13dd;
if (s13dc)
{
bool s13e5 = (_uvChi.x > 44.5);
if (s13e5)
{
(s13e5 = (_uvChi.x < 49.5));
}
(s13dc = (!s13e5));
}
if (s13dc)
{
float se73 = abs(_uvRest.x);
float se74 = (((se73 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009));
float se75 = (((se73 - 0.209999993) * 0.703000009) + ((_uvRest.y - 1.42799997) * 0.694999993));
bool s13e6 = (se74 > 0.0149999997);
if (s13e6)
{
(s13e6 = (se75 > -0.115000002));
}
bool se76 = s13e6;
bool s13e8 = {0};
if (se76)
{
(s13e8 = (se74 < 0.460000008));
}
else
{
bool s13e9 = (_uvRest.y > 0.899999976);
if (s13e9)
{
bool s13ea = (_uvRest.y < 1.42499995);
if ((!s13ea))
{
bool s13eb = (se73 > 0.104999997);
if (s13eb)
{
(s13eb = (_uvRest.y < 1.52999997));
}
(s13ea = s13eb);
}
(s13e9 = s13ea);
}
(s13e8 = s13e9);
}
bool s13e7 = s13e8;
if (s13e7)
{
(s13e7 = (f_coperto(_uvRest, _uvCopre.y) > lerp(0.0350000001, -0.0199999996, step(0.995000005, _uvCopre.y))));
}
if (s13e7)
{
discard;
}
}
bool s13ed = (_uvCopre.x > 0.75);
if (s13ed)
{
bool s13ee = (se72 == 20);
if ((!s13ee))
{
bool s13ef = (_uvChi.x > 34.5);
if (s13ef)
{
(s13ef = (_uvChi.x < 39.5));
}
(s13ee = s13ef);
}
(s13ed = s13ee);
}
bool s13ec = s13ed;
if (s13ec)
{
(s13ec = (_uvRest.y > 1.51999998));
}
if (s13ec)
{
float2 se77 = (_uvRest.yz - float2(1.53999996, 0.0160000008));
float se78 = atan_emu(se77.x, se77.y);
float se79 = pow(min(1.0, (abs(_uvRest.x) / (0.108000003 + (_uvCopre.z * 0.600000024)))), 1.61300004);
float se7a = ((lerp(0.284000009, 0.128000006, smoothstep(1.5, 3.51999998, se78)) + _uvCopre.z) * pow(max(0.0, (1.0 - (se79 * se79))), 0.289999992));
if ((se78 < -0.600000024))
{
(se78 += 6.28318024);
}
bool s13f0 = (se78 > 1.25999999);
if (s13f0)
{
(s13f0 = (length(se77) > (se7a - 0.00700000022)));
}
if (s13f0)
{
discard;
}
}
bool s13f4 = (_uvCopre.x > 0.819999993);
if (s13f4)
{
(s13f4 = (se72 == 20));
}
bool s13f3 = s13f4;
if (s13f3)
{
(s13f3 = (_uvChi.x < 9.5));
}
bool s13f2 = s13f3;
if (s13f2)
{
(s13f2 = (_uvRest.z < (lerp(0.061999999, 0.0299999993, smoothstep(1.65999997, 1.74000001, _uvRest.y)) + (0.0599999987 * smoothstep(1.76499999, 1.79999995, _uvRest.y)))));
}
bool s13f1 = s13f2;
if (s13f1)
{
(s13f1 = (_uvRest.y > 1.39999998));
}
if (s13f1)
{
discard;
}
}
float f_cas3(in float3 se7c)
{
(se7c = frac((se7c * float3(0.103100002, 0.103, 0.0973000005))));
(se7c += dot(se7c, (se7c.yxz + 33.3300018)));
return frac(((se7c.x + se7c.y) * se7c.z));
}
float f_grumi(in float3 se7e)
{
float3 se7f = floor(se7e);
float3 se80 = frac(se7e);
(se80 = ((se80 * se80) * (3.0 - (2.0 * se80))));
float2 se81 = {0.0, 1.0};
return lerp(lerp(lerp(f_cas3(se7f), f_cas3((se7f + se81.yxx)), se80.x), lerp(f_cas3((se7f + se81.xyx)), f_cas3((se7f + se81.yyx)), se80.x), se80.y), lerp(lerp(f_cas3((se7f + se81.xxy)), f_cas3((se7f + se81.yxy)), se80.x), lerp(f_cas3((se7f + se81.xyy)), f_cas3((se7f + se81.yyy)), se80.x), se80.y), se80.z);
}
float f_fiocco(in float3 se83, in float se84)
{
float3 se85 = floor(se83);
float3 se86 = (frac(se83) - 0.5);
float se87 = f_cas3((se85 + 7.0));
float3 se88 = ((vec3_ctor(f_cas3((se85 + 11.0)), f_cas3((se85 + 23.0)), f_cas3((se85 + 37.0))) - 0.5) * 0.5);
float s13f5 = {0};
if ((se87 < se84))
{
(s13f5 = smoothstep((0.119999997 + ((0.25999999 * se87) / max(se84, 0.00999999978))), 0.0599999987, length((se86 - se88))));
}
else
{
(s13f5 = 0.0);
}
return s13f5;
}
float4 f_tinta(in float se8a)
{
float4 se8b = gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((((_uvChi.x + (_uvPortato * 49.0)) + se8a) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
(se8b.xyz = pow(se8b.xyz, float3(2.20000005, 2.20000005, 2.20000005)));
return se8b;
}
float4 f_cella_int(in int se8d)
{
return gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(se8d, int_ctor((_uvChi.y + 0.5))), 0);
}
float f_cadeCalzone(in float3 se8f)
{
float se90 = (abs(se8f.x) - (0.0879999995 + ((0.0289999992 * (0.894999981 - se8f.y)) / 0.800000012)));
float se91 = ((se8f.y - (0.289999992 * se90)) + ((0.159999996 * se8f.z) * sign(se8f.x)));
float se92 = ((se8f.y - (0.439999998 * se90)) + (0.150000006 * se8f.z));
float se93 = ((0.00499999989 * (1.0 - smoothstep(0.0, 0.0489999987, abs((se91 - 0.224999994))))) - (0.00170000002 * (1.0 - smoothstep(0.0, 0.0309999995, abs((se91 - 0.259000003))))));
float se94 = smoothstep(-0.0599999987, 0.0799999982, se90);
return (((smoothstep(0.140000001, 0.180000007, se8f.y) * se93) + ((0.00219999999 * se94) * (1.0 - smoothstep(0.0, 0.0820000023, abs((se92 - 0.603999972)))))) + ((0.00179999997 * (0.300000012 + (0.699999988 * se94))) * (1.0 - smoothstep(0.0, 0.0949999988, abs(((se8f.y + (0.430000007 * se90)) - 0.354999989))))));
}
float f_cadeGiacca(in float3 se96)
{
float se97 = abs(se96.x);
float s13f6 = {0};
if ((se96.x < 0.0))
{
(s13f6 = -1.0);
}
else
{
(s13f6 = 1.0);
}
float se98 = s13f6;
float se99 = (f_storto((se96 * 0.800000012)) + (0.349999994 * se98));
float3 se9a = (vec3_ctor(se97, se96.yz) - float3(0.209999993, 1.42799997, 0.0));
float se9b = dot(se9a, float3(0.694999993, -0.703000009, 0.149000004));
float se9c = smoothstep(0.165000007, 0.234999999, (se97 - (max(0.0, (se96.y - 1.39999998)) * 0.5)));
float s13f7 = {0};
if ((se96.z > 0.0))
{
(s13f7 = 1.0);
}
else
{
(s13f7 = -0.699999988);
}
float se9d = ((((0.00700000022 * smoothstep(0.850000024, 0.899999976, se96.y)) * smoothstep(1.24000001, 1.08000004, se96.y)) * (0.349999994 + (0.649999976 * smoothstep(0.0199999996, 0.140000001, se97)))) * f_cresta((((se96.y + ((0.180000007 * se97) * s13f7)) / 0.0719999969) + (0.449999988 * se99))));
float se9e = (((0.00680000009 * smoothstep(0.0599999987, 0.159999996, se9b)) * smoothstep(0.5, 0.439999998, se9b)) * f_cresta((((se9b + (0.0299999993 * sin((atan_emu(se9a.z, (se9a.x + se9a.y)) + se98)))) / 0.0659999996) + (0.400000006 * se99))));
return lerp(se9d, se9e, se9c);
}
float f_viva_int(in int sea0, in float sea1)
{
int s13f8 = {0};
if ((_uvRest.x < 0.0))
{
(s13f8 = 1);
}
else
{
(s13f8 = 0);
}
int sea2 = s13f8;
float3 sea3 = _uvRest;
if ((sea0 == 3))
{
float4 sea4 = f_cella_int((212 + sea2));
float4 sea5 = f_cella_int((194 + sea2));
return (f_pSnodo(sea3, sea5.xyz, normalize((sea5.xyz - sea4.xyz)), f_cella_int((210 + sea2)).xyz, sea5.w, 0.0799999982, sea1) + (f_pAnca_float4(sea3, sea4, sea1) * smoothstep(0.860000014, 0.800000012, sea3.y)));
}
float4 sea6 = f_cella_int((196 + sea2));
float4 sea7 = f_cella_int((192 + sea2));
float sea8 = abs(sea3.x);
float sea9 = {0.0};
if ((sea8 > 0.25))
{
(sea9 = (f_pSnodo(sea3, sea7.xyz, normalize((sea7.xyz - sea6.xyz)), f_cella_int((208 + sea2)).xyz, sea7.w, 0.0579999983, sea1) * smoothstep(0.25, 0.289999992, sea8)));
}
if ((sea8 < 0.340000004))
{
(sea9 += ((f_pSpalla_float4(sea3, sea6, sea1) * smoothstep(0.340000004, 0.289999992, sea8)) + (f_pVita_float4(sea3, f_cella_int(214), sea1) * smoothstep(0.239999995, 0.200000003, sea8))));
}
return sea9;
}
float4 f_grezza(in float seab)
{
return gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor((seab + 0.5)), int_ctor((_uvChi.y + 0.5))), 0);
}
float3 f_lin_float4(in float4 sead)
{
return pow(sead.xyz, float3(2.20000005, 2.20000005, 2.20000005));
}
float f_caso(in float2 seaf)
{
float3 seb0 = frac((vec3_ctor(seaf.xyx) * 0.103100002));
(seb0 += dot(seb0, (seb0.yzx + 33.3300018)));
return frac(((seb0.x + seb0.y) * seb0.z));
}
float f_onde(in float2 seb2)
{
float2 seb3 = floor(seb2);
float2 seb4 = frac(seb2);
(seb4 = ((seb4 * seb4) * (3.0 - (2.0 * seb4))));
return lerp(lerp(f_caso(seb3), f_caso((seb3 + float2(1.0, 0.0))), seb4.x), lerp(f_caso((seb3 + float2(0.0, 1.0))), f_caso((seb3 + float2(1.0, 1.0))), seb4.x), seb4.y);
}
float f_norve(in float2 seb6)
{
float2 seb7 = floor((abs((frac(seb6) - 0.5)) * 17.0));
float seb8 = (seb7.x + seb7.y);
float seb9 = (((step(seb8, 7.5) * step(0.5, abs((seb7.x - seb7.y)))) * step(1.5, abs((seb8 - 4.0)))) + step(seb8, 0.5));
return clamp((seb9 + (step(abs((seb8 - 8.0)), 0.400000006) * step(seb7.y, 2.5))), 0.0, 1.0);
}
float2 f_scritta_int(in int sebb, in float2 sebc, in float2 sebd, in float sebe)
{
float2 sebf = (((sebc - sebd) / vec2_ctor(sebe, (sebe * 0.125))) + 0.5);
float2 sec0 = vec2_ctor(((sebf.x + float_ctor_int((sebb % 2))) * 0.5), (1.0 - (((float_ctor_int((sebb / 2)) + 1.0) - sebf.y) / 16.0)));
float2 sec1 = (float2(0.5, 0.0625) * (1.0 - _uuPassoStampa));
float2 sec2 = gl_texture2DGrad(_uscritte, sec0, (ddx(sebf) * sec1), (ddy(sebf) * sec1)).xy;
float2 s13f9 = {0, 0};
bool s13fc = (sebf.x < 0.0);
if ((!s13fc))
{
(s13fc = (sebf.x > 1.0));
}
bool s13fb = s13fc;
if ((!s13fb))
{
(s13fb = (sebf.y < 0.0299999993));
}
bool s13fa = s13fb;
if ((!s13fa))
{
(s13fa = (sebf.y > 0.970000029));
}
if (s13fa)
{
(s13f9 = float2(0.0, 0.0));
}
else
{
(s13f9 = sec2);
}
return s13f9;
}
float3 f_fibraCapelli(in float sec4, in float sec5, in float sec6, in float sec7, in float sec8, in float sec9)
{
float seca = (sec6 * 2.39996004);
float secb = sin((seca + (sec5 * (5.30000019 + (3.9000001 * sec8)))));
float secc = (((sec4 * sec9) * (1.60000002 + (frac((sec6 * 0.617999971)) * 0.600000024))) + (secb * 0.340000004));
float secd = (fwidth(secc) * exp2(_uuScarto));
float sece = (sec7 * (1.0 - smoothstep(0.180000007, 0.639999986, secd)));
if ((sece < 0.00200000009))
{
return float3(1.0, 0.0, 0.0);
}
float secf = (1.0 - smoothstep(0.064000003, 0.239999995, secd));
float sed0 = ((secc * 6.28318501) + seca);
float sed1 = sin(sed0);
float sed2 = sin(((2.71000004 * sed0) + (sec5 * 2.5999999)));
float sed3 = (((sed1 * 0.209999993) + ((secf * 0.104999997) * sed2)) * sece);
return vec3_ctor((1.0 + sed3), (sece * ((0.239999995 * cos(sed0)) + ((secf * 0.0900000036) * sed2))), (sece * ((0.270000011 * secb) + (0.159999996 * sed1))));
}
float3 f_irideGente(in float3 sed5, in float3 sed6, in float2 sed7, in float sed8, in float sed9)
{
float2 seda = (sed7 - float2(0.262699991, 0.932200015));
float sedb = length(seda);
float sedc = dot(sed5, float3(0.330000013, 0.330000013, 0.330000013));
float sedd = (1.0 - smoothstep(1.70000005, 5.0, sed8));
float3 sede = (lerp(vec3_ctor(dot(sed6, float3(0.300000012, 0.550000012, 0.150000006))), sed6, 0.860000014) * ((sedc * 3.0) + 0.0700000003));
float sedf = max(length((fwidth(seda) * exp2(_uuScarto))), 9.99999975e-05);
bool s13fd = (sedd > 0.00999999978);
if (s13fd)
{
(s13fd = (sedb < 0.0219999999));
}
if (s13fd)
{
float see0 = (0.5 + (0.5 * clamp((seda.y * 53.0), -1.0, 1.0)));
float see1 = (1.0 - smoothstep(0.000449999992, 0.0027999999, sedf));
float see2 = atan_emu(seda.y, (seda.x + 9.99999997e-07));
float see3 = ((see2 * 41.0) + (2.0 * sin(((11.0 * see2) + (sedb * 360.0)))));
float see4 = ((0.189999998 * sin(see3)) + (0.109999999 * sin(((65.0 * see2) + (sedb * 437.0)))));
float see5 = (1.0 - smoothstep(0.000300000014, 0.00209999993, abs(((sedb - 0.0109999999) + (0.0013 * sin((see2 * 14.0)))))));
(sede *= (1.0 + (sedd * (((see0 - 0.5) * 0.340000004) + (see1 * (see4 + (0.109999999 * see5)))))));
}
float see6 = smoothstep(0.0219999999, 0.0599999987, abs(seda.x));
float3 see7 = (sed5 * lerp(float3(0.939999998, 0.930000007, 0.920000017), float3(0.800000012, 0.620000005, 0.579999983), see6));
(sed5 = lerp(see7, sede, (1.0 - smoothstep(0.0175000001, 0.0205000006, sedb))));
(sed5 = lerp(sed5, float3(0.00400000019, 0.00400000019, 0.00400000019), (1.0 - smoothstep(0.00639999984, 0.00779999979, sedb))));
(sed5 *= lerp(1.0, 0.49000001, (smoothstep(0.0164999999, 0.0195000004, sedb) * (1.0 - smoothstep(0.0195000004, 0.0225000009, sedb)))));
(sed5 *= (lerp(0.400000006, 1.0, smoothstep(-0.0340000018, 0.00200000009, seda.y)) * lerp(1.0, 0.720000029, see6)));
return (sed5 * (1.0 - ((0.270000011 * sedd) * smoothstep(0.129999995, 0.5, sed9))));
}
void f_arcoGente(in float2 see9, in float seea, in float seeb, in float seec, inout float seed, inout float seee, inout float seef)
{
float2 sef0 = (vec2_ctor(abs((see9.x - 0.5)), see9.y) * 1024.0);
float sef1 = max((fwidth(sef0.x) * exp2(_uuScarto)), (fwidth(sef0.y) * exp2(_uuScarto)));
bool s13ff = (sef0.y < 192.0);
if ((!s13ff))
{
(s13ff = (sef0.y > 338.0));
}
bool s13fe = s13ff;
if ((!s13fe))
{
(s13fe = (sef0.x > 153.0));
}
if (s13fe)
{
return;
}
float sef2 = ((1.0 - smoothstep(1.39999998, 4.30000019, seec)) * (1.0 - smoothstep(1.20000005, 4.0, sef1)));
if ((sef2 < 0.00100000005))
{
return;
}
float sef3 = (smoothstep(13.0, 38.0, sef0.x) * (1.0 - smoothstep(95.0, 126.0, sef0.x)));
float sef4 = (sef0.x - 71.0);
float sef5 = ((sef0.y - 253.0) - ((0.00600000005 * sef4) * sef4));
float sef6 = ((1.0 - smoothstep(2.0, 10.0, abs(sef5))) * sef3);
float sef7 = ((sef0.y - 274.0) - ((0.00999999978 * sef4) * sef4));
float sef8 = ((1.0 - smoothstep(0.600000024, 3.20000005, abs(sef7))) * sef3);
float sef9 = smoothstep(0.25, 4.0, abs(seea));
float sefa = (sef0.x - 109.0);
float sefb = (smoothstep(95.0, 114.0, sef0.x) * (1.0 - smoothstep(119.0, 150.0, sef0.x)));
float sefc = (sef0.y - 296.0);
float sefd = (sefb * (1.0 - smoothstep(0.400000006, 2.20000005, min(abs((sefc - (0.439999998 * sefa))), abs(((sefc + (0.239999995 * sefa)) + 5.0))))));
float sefe = ((((1.0 - smoothstep(1.0, 4.0, abs(((sef0.x - 10.0) - ((sef0.y - 239.0) * 0.159999996))))) * smoothstep(208.0, 237.0, sef0.y)) * (1.0 - smoothstep(247.0, 266.0, sef0.y))) * smoothstep(0.100000001, 2.0, (-seea)));
float seff = (((0.550000012 * sef8) + (sefd * ((0.360000014 * seeb) + (0.639999986 * sef9)))) + (sefe * 0.819999993));
(seed += (sef2 * ((0.000319999992 * sef6) - (0.000239999994 * seff))));
(seee += (sef2 * ((0.0759999976 * sef6) - (0.0340000018 * sef8))));
(seef *= (1.0 - ((0.0799999982 * sef2) * seff)));
}
float f_peli(in float2 sf02, in float sf03)
{
float2 sf04 = floor(sf02);
float2 sf05 = frac(sf02);
float sf06 = {0.0};
{ for(int sf07 = {-1}; (sf07 < 2); (sf07++))
{
{ for(int sf08 = {-1}; (sf08 < 1); (sf08++))
{
float2 sf09 = vec2_ctor(float_ctor_int(sf07), float_ctor_int(sf08));
float2 sf0a = (sf04 + sf09);
if ((f_caso((sf0a + 3.0)) > sf03))
{
continue;
}
float2 sf0b = ((sf05 - sf09) - vec2_ctor(f_caso(sf0a), (f_caso((sf0a + 17.0)) * 0.600000024)));
float sf0c = sf0b.y;
bool s1400 = (sf0c < 0.0);
if ((!s1400))
{
(s1400 = ((sf0c > 1.10000002) + false));
}
if (s1400)
{
continue;
}
float sf0d = ((f_caso((sf0a + 31.0)) - 0.5) * 0.899999976);
(sf06 = (max(sf06, smoothstep((0.100000001 * (1.14999998 - sf0c)), (0.0299999993 * (1.14999998 - sf0c)), abs((sf0b.x - ((sf0d * sf0c) * sf0c))))) + 0.0));
}
}
}
}
return sf06;
}
float f_segmento(in float2 sf0f, in float2 sf10, in float2 sf11)
{
float2 sf12 = (sf0f - sf10);
float2 sf13 = (sf11 - sf10);
return length((sf12 - (sf13 * clamp((dot(sf12, sf13) / dot(sf13, sf13)), 0.0, 1.0))));
}
float3 f_grana(in float2 sf15)
{
float2 sf16 = ((sf15 * float2(0.800000012, 4.5999999)) + 0.129999995);
float2 sf17 = ddx(sf15);
float2 sf18 = ddy(sf15);
float2 sf19 = abs(((frac(sf16) * 2.0) - 1.0));
float3 sf1a = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf19.x)), (0.0199999996 + (0.129999995 * sf19.y)), 0.0), (sf17 * float2(1.44000006, 1.20000005)), (sf18 * float2(1.44000006, 1.20000005))).xyz / float3(0.574999988, 0.272000015, 0.165999994));
(sf16 = ((sf15 * float2(2.0999999, 11.0)) + 0.370000005));
(sf19 = abs(((frac(sf16) * 2.0) - 1.0)));
float3 sf1b = (gl_texture2DArrayGrad(_upelli, vec3_ctor((0.0500000007 + (0.899999976 * sf19.x)), (0.0199999996 + (0.129999995 * sf19.y)), 1.0), (sf17 * float2(3.79999995, 2.9000001)), (sf18 * float2(3.79999995, 2.9000001))).xyz / float3(0.600000024, 0.275000006, 0.165000007));
return (lerp(float3(1.0, 1.0, 1.0), clamp(sf1a, 0.550000012, 1.5), 0.620000005) * lerp(float3(1.0, 1.0, 1.0), clamp(sf1b, 0.550000012, 1.5), 0.419999987));
}
void f_stoffaBagno(inout float3 sf1d, in float sf1e)
{
float3 sf1f = _uvRest;
float sf20 = (_uvUvp.x * 0.0500000007);
float4 sf22 = f_grezza(50.0);
float3 sf23 = f_lin_float4(sf22);
float3 sf24 = f_lin_float4(f_grezza(51.0));
bool s1401 = (sf1f.y > 1.33500004);
if ((!s1401))
{
bool s1402 = (sf1f.z < 0.0);
if (s1402)
{
(s1402 = (sf1f.y > 1.26400006));
}
(s1401 = s1402);
}
bool sf25 = s1401;
if (sf25)
{
(sf20 = min(sf20, 0.00300000003));
}
float s1403 = {0};
if ((sf1f.y < 1.10000002))
{
(s1403 = (atan_emu(sf1f.x, sf1f.z) * 0.150000006));
}
else
{
(s1403 = (atan_emu(sf1f.x, sf1f.z) * 0.135000005));
}
float sf26 = s1403;
float sf27 = (sf1f.y + (0.00109999999 * sin(((sf1f.x * 60.0) + 1.0))));
float sf28 = (max((fwidth(sf26) * exp2(_uuScarto)), (fwidth(sf27) * exp2(_uuScarto))) * 1000.0);
float sf29 = ((abs((frac((sf27 / 0.0209999997)) - 0.5)) * 0.0209999997) - 0.00524999993);
float sf2a = max((fwidth(sf27) * exp2(_uuScarto)), 0.000199999995);
float s1404 = {0};
if (sf25)
{
(s1404 = 0.0);
}
else
{
(s1404 = 1.0);
}
float sf2b = ((smoothstep((-sf2a), sf2a, sf29) * step(0.5, sf22.w)) * s1404);
(sf1d = lerp(sf23, sf24, sf2b));
float sf2c = (1.0 - smoothstep(0.349999994, 1.10000002, sf28));
float sf2d = ((sin(((sf26 * 6283.0) / 1.14999998)) * 0.5) + 0.5);
float sf2e = ((sin((((sf27 * 6283.0) / 0.899999976) + (3.1400001 * step(0.5, frac(((sf26 * 1000.0) / 1.14999998)))))) * 0.5) + 0.5);
(sf1d *= lerp(0.930000007, ((0.839999974 + (0.119999997 * sf2d)) + (0.0500000007 * sf2e)), sf2c));
(sc9f += (((sf2d * 9.99999975e-05) + (sf2e * 3.9999999e-05)) * sf2c));
float sf2f = max((fwidth(sf20) * exp2(_uuScarto)), 0.000119999997);
float s1405 = {0};
if (sf25)
{
(s1405 = 0.0);
}
else
{
(s1405 = 1.0);
}
float sf30 = (smoothstep((0.00680000009 + sf2f), (0.00680000009 - sf2f), sf20) * s1405);
(sf1d = lerp(sf1d, (sf23 * 0.939999998), sf30));
float s1406 = {0};
if (sf25)
{
(s1406 = 0.0);
}
else
{
(s1406 = 1.0);
}
(sc9f += ((0.000500000024 * smoothstep(0.00700000022, 0.00579999993, sf20)) * s1406));
float sf31 = (1.0 - smoothstep(0.000199999995, 0.000699999975, (fwidth(sf20) * exp2(_uuScarto))));
float sf32 = (step(0.319999993, frac((((sf26 + sf27) * 1000.0) / 2.5999999))) * sf31);
if ((!sf25))
{
float sf33 = smoothstep(0.000380000012, 0.000180000003, abs((sf20 - 0.00520000001)));
float sf34 = smoothstep(0.000380000012, 0.000180000003, abs((sf20 - 0.00359999994)));
(sf1d = lerp(sf1d, min(float3(1.0, 1.0, 1.0), ((sf23 * 1.25) + 0.0299999993)), ((max(sf33, sf34) * sf32) * 0.800000012)));
(sc9f -= ((max(sf33, sf34) * 0.000159999996) * sf31));
(sf1d *= (1.0 - (0.280000001 * smoothstep(0.000899999985, 0.0, abs((sf20 - 0.00700000022))))));
}
float s1407 = {0};
if (sf25)
{
(s1407 = 0.0);
}
else
{
(s1407 = 1.0);
}
float sf35 = (((f_onde(vec2_ctor((sf26 * 34.0), (sf27 * 120.0))) - 0.5) * smoothstep(0.0299999993, 0.00800000038, sf20)) * s1407);
(sc9f += (sf35 * 0.000699999975));
(sf1d *= (1.0 + (sf35 * 0.100000001)));
float4 sf36 = f_grezza(54.0);
(sc9a = lerp(0.620000005, 0.400000006, sf36.x));
(sf1d *= (1.0 - (0.159999996 * sf36.x)));
(sc9c = 1.0);
(sc99 = 1.0);
(sc9d = 0.119999997);
}
void f_pelleNuda(inout float3 sf38, in float sf39)
{
if ((_uvChi.x > 0.5))
{
f_stoffaBagno(sf38, sf39);
return;
}
float4 sf3a = f_grezza(54.0);
bool sf3b = (sf3a.w > 0.5);
float3 sf3c = _uvRest;
float sf3d = abs(sf3c.x);
float sf3e = (1.0 - smoothstep(3.0, 7.0, sf39));
float s1408 = {0};
if ((sf3c.x < 0.0))
{
(s1408 = -1.0);
}
else
{
(s1408 = 1.0);
}
float sf3f = s1408;
bool s1409 = ((sf3d - (max(0.0, (sf3c.y - 1.39999998)) * 0.5)) > 0.200000003);
if (s1409)
{
(s1409 = (sf3c.y > 0.949999988));
}
bool sf40 = s1409;
float3 sf41 = (vec3_ctor(sf3d, sf3c.y, sf3c.z) - float3(0.2104, 1.42809999, -0.0253999997));
float3 sf42 = (vec3_ctor(sf3d, sf3c.y, sf3c.z) - float3(0.416200012, 1.2299, -0.0192000009));
float3 sf43 = {0.720000029, -0.693000019, 0.0219999999};
float3 sf44 = {0.633000016, -0.680000007, 0.370000005};
float sf45 = min(0.28580001, dot(sf41, sf43));
float sf46 = max(0.0, dot(sf42, sf44));
float3 sf47 = (sf41 - (sf43 * sf45));
(sf42 -= (sf44 * sf46));
if ((dot(sf42, sf42) < dot(sf47, sf47)))
{
(sf47 = sf42);
(sf45 = (0.28580001 + sf46));
}
float sf48 = atan_emu(dot(sf47, float3(0.711000025, 0.703000009, 0.0)), sf47.z);
float2 s140a = {0, 0};
if (sf40)
{
(s140a = vec2_ctor((sf48 * 0.0450000018), sf45));
}
else
{
float2 s140b = {0, 0};
if ((sf3c.y < 0.800000012))
{
(s140b = vec2_ctor((atan_emu((sf3d - 0.100000001), sf3c.z) * 0.0599999987), sf3c.y));
}
else
{
(s140b = vec2_ctor((atan_emu(sf3c.x, sf3c.z) * 0.159999996), sf3c.y));
}
(s140a = s140b);
}
float2 sf49 = s140a;
float s140c = {0};
if (sf40)
{
(s140c = smoothstep(0.547999978, 0.469999999, sf45));
}
else
{
(s140c = 1.0);
}
float s140d = {0};
bool s140e = (sf3c.y > 1.39999998);
if (s140e)
{
(s140e = (!sf40));
}
if (s140e)
{
(s140d = smoothstep(0.0, 0.0350000001, ((1.49300003 + (max(0.0, (0.064000003 - sf3c.z)) * 0.340000004)) - sf3c.y)));
}
else
{
(s140d = 1.0);
}
float sf4a = (s140c * s140d);
float sf4b = f_onde(((sf3c.xy * 21.0) + (sf3c.z * 17.0)));
float sf4c = f_onde(((sf49 * 260.0) + 3.0));
float sf4d = (f_onde(((sf3c.xy * 95.0) + (sf3c.z * 60.0))) - 0.5);
(sf38 *= (1.0 + (sf4d * float3(0.0500000007, 0.109999999, 0.109999999))));
(sf38 *= lerp(float3(1.01999998, 0.949999988, 0.930000007), float3(0.99000001, 1.03999996, 1.03999996), sf4b));
(sf38 *= (0.985000014 + (0.0299999993 * sf4c)));
float sf4e = {0.0};
if (sf40)
{
float s1502 = (((sf45 - 0.287999988) + (0.0199999996 * (sf4b - 0.5))) / 0.0260000005);
(sf4e = (((0.800000012 * exp((-(s1502 * s1502)))) * smoothstep(-0.200000003, -0.949999988, cos(sf48))) + (0.400000006 * smoothstep(0.460000008, 0.540000021, sf45))));
}
else
{
if ((sf3c.y < 0.800000012))
{
float s1503 = ((sf3c.y - 0.5) / 0.0350000001);
(sf4e = (exp((-(s1503 * s1503))) * smoothstep(0.0, 0.0599999987, sf3c.z)));
}
else
{
float s1504 = ((sf3c.y - 1.44000006) / 0.0350000001);
(sf4e = (((0.550000012 * exp((-(s1504 * s1504)))) * smoothstep(0.0, 0.0500000007, sf3c.z)) + ((0.400000006 * smoothstep(0.129999995, 0.189999998, sf3d)) * smoothstep(1.39999998, 1.46000004, sf3c.y))));
}
}
(sf38 = lerp(sf38, (sf38 * float3(1.05999994, 0.75999999, 0.720000029)), (clamp((sf4e * sf4a), 0.0, 1.0) * 0.550000012)));
{
float sf4f = (smoothstep(0.170000002, 0.25, (sf3d - (max(0.0, (sf3c.y - 1.39999998)) * 0.5))) * smoothstep(0.959999979, 1.01999998, sf3c.y));
float sf50 = lerp(sf3c.x, (sf3f * (sf3d - 0.100000001)), smoothstep(0.879999995, 0.720000029, sf3c.y));
float sf51 = smoothstep(0.349999994, 0.649999976, (abs(sf3c.z) / ((abs(sf3c.z) + (abs(sf50) * 0.75)) + 9.99999975e-05)));
float sf52 = dot(sf47, float3(0.711000025, 0.703000009, 0.0));
float sf53 = smoothstep(0.349999994, 0.649999976, (abs(sf52) / ((abs(sf52) + abs(sf47.z)) + 9.99999975e-05)));
float3 sf54 = {1.0, 1.0, 1.0};
if ((sf4f < 0.995000005))
{
(sf54 = lerp(f_grana(vec2_ctor(((sf3c.z * 1.01999998) + 3.0), sf3c.y)), f_grana(vec2_ctor(sf3c.x, sf3c.y)), sf51));
}
if ((sf4f > 0.00499999989))
{
(sf54 = lerp(sf54, lerp(f_grana(vec2_ctor((sf52 + 1.70000005), sf45)), f_grana(vec2_ctor((sf47.z + 0.600000024), sf45)), sf53), sf4f));
}
{
float3 sf55 = cross(ddx(sf3c), ddy(sf3c));
float sf56 = (smoothstep(0.620000005, 0.860000014, (abs(sf55.y) / max(length(sf55), 9.99999972e-10))) * step(1.36000001, sf3c.y));
if ((sf56 > 0.00999999978))
{
(sf54 = lerp(sf54, f_grana(vec2_ctor((sf3c.x + 5.0), sf3c.z)), sf56));
}
}
(sf38 *= lerp(float3(1.0, 1.0, 1.0), sf54, sf4a));
}
float s140f = {0};
if ((_uvCav > -5.0))
{
(s140f = _uvCav);
}
else
{
(s140f = 0.0);
}
float sf57 = (s140f * sf4a);
(sc9c = (1.0 - (0.300000012 * smoothstep(0.0, 0.899999976, sf57))));
(sf38 = lerp(sf38, (sf38 * float3(0.939999998, 0.800000012, 0.769999981)), (smoothstep(0.0500000007, 0.899999976, sf57) * 0.5)));
(sc9a = (0.560000002 + (0.0799999982 * sf4b)));
bool s1411 = (!sf40);
if (s1411)
{
(s1411 = (sf3c.y > 0.949999988));
}
bool s1410 = s1411;
if (s1410)
{
(s1410 = (sf3c.z > 0.0));
}
bool sf58 = s1410;
if (sf58)
{
float2 sf59 = vec2_ctor(sf3c.x, (sf3c.y - 1.06200004));
float sf5a = length((sf59 * float2(1.25, 0.800000012)));
float sf5b = (smoothstep(0.00850000046, 0.00200000009, length(((sf59 - float2(0.0, 0.00219999999)) * float2(1.04999995, 1.35000002)))) * smoothstep(0.00899999961, 0.00600000005, sf5a));
(sc9f -= (0.00340000005 * smoothstep(0.00949999969, 0.00200000009, sf5a)));
(sc9f += ((0.00079999998 * smoothstep(0.00600000005, 0.0, abs((sf5a - 0.0104999999)))) * step(1.06200004, sf3c.y)));
(sf38 *= lerp(float3(1.0, 1.0, 1.0), float3(0.74000001, 0.600000024, 0.560000002), (sf5b * 0.800000012)));
(sc9c *= (1.0 - (0.449999988 * sf5b)));
}
bool s1412 = (sf58 && sf3b);
if (s1412)
{
(s1412 = (sf3a.y < 0.5));
}
if (s1412)
{
float sf5c = length(vec2_ctor((sf3d - 0.0979999974), (sf3c.y - 1.29299998)));
float sf5d = (sf5c + (0.00159999996 * (f_onde((sf3c.xy * 900.0)) - 0.5)));
(sf38 = lerp(sf38, (sf38 * float3(0.720000029, 0.5, 0.479999989)), (smoothstep(0.0125000002, 0.00949999969, sf5d) * 0.800000012)));
(sc9f += (0.00219999999 * smoothstep(0.00419999985, 0.00179999997, sf5c)));
}
if ((sf3e > 0.00999999978))
{
float2 sf5e = (sf49 * 1150.0);
float sf5f = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(sf5e.x) * exp2(_uuScarto)), (fwidth(sf5e.y) * exp2(_uuScarto)))));
if ((sf5f > 0.00999999978))
{
float2 sf60 = floor(sf5e);
float2 sf61 = ((frac(sf5e) - 0.5) - ((vec2_ctor(f_caso(sf60), f_caso((sf60 + 5.0))) - 0.5) * 0.600000024));
float sf62 = (smoothstep(0.360000014, 0.0500000007, length(sf61)) * (0.300000012 + (0.699999988 * f_caso((sf60 + 11.0)))));
(sc9f -= ((sf62 * 4.99999987e-05) * sf5f));
(sf38 *= (1.0 - ((0.100000001 * sf62) * sf5f)));
(sc9f += (((f_onde((sf49 * 1900.0)) - 0.5) * 5.99999985e-05) * sf5f));
}
{
float2 sf63 = (sf49 * 62.0);
float2 sf64 = floor(sf63);
float2 sf65 = ((frac(sf63) - 0.5) - ((vec2_ctor(f_caso((sf64 + 2.0)), f_caso((sf64 + 8.0))) - 0.5) * 0.699999988));
float sf66 = (step(0.930000007, f_caso((sf64 + 41.0))) * smoothstep(0.100000001, 0.0500000007, (length(sf65) * (1.20000005 + f_caso((sf64 + 4.0))))));
(sf38 = lerp(sf38, (sf38 * float3(0.419999987, 0.300000012, 0.25999999)), (((sf66 * sf3e) * 0.800000012) * (1.0 - smoothstep(0.25, 0.699999988, ((fwidth(sf63.x) * exp2(_uuScarto)) * 4.0))))));
float2 sf67 = (sf49 * 210.0);
float2 sf68 = floor(sf67);
float2 sf69 = ((frac(sf67) - 0.5) - ((vec2_ctor(f_caso((sf68 + 2.0)), f_caso((sf68 + 8.0))) - 0.5) * 0.600000024));
float s1413 = {0};
bool s1414 = sf40;
if ((!s1414))
{
(s1414 = (sf3c.y > 1.29999995));
}
if (s1414)
{
(s1413 = 1.0);
}
else
{
(s1413 = 0.200000003);
}
float sf6a = (((step(0.800000012, f_caso((sf68 + 23.0))) * smoothstep(0.219999999, 0.0799999982, length(sf69))) * smoothstep(0.5, 0.75, f_onde(((sf3c.xy * 13.0) + 4.0)))) * s1413);
(sf38 = lerp(sf38, (sf38 * float3(0.779999971, 0.600000024, 0.519999981)), ((sf6a * sf3e) * 0.550000012)));
}
bool s1415 = sf3b;
if (s1415)
{
(s1415 = (sf3a.z > 0.0199999996));
}
if (s1415)
{
float sf6b = {0.0};
float2 sf6c = sf49;
if (sf40)
{
(sf6b = ((smoothstep(0.239999995, 0.360000014, sf45) * (0.550000012 + (0.449999988 * cos((sf48 - 0.800000012))))) * 0.800000012));
(sf6c = vec2_ctor((sf49.x + (sf49.y * 0.349999994)), sf49.y));
}
else
{
if ((sf3c.y < 0.800000012))
{
(sf6b = (0.800000012 * smoothstep(0.800000012, 0.660000026, sf3c.y)));
(sf6c = vec2_ctor(((sf49.x + (0.00999999978 * f_onde((sf3c.xy * 38.0)))) + ((sf49.y * 0.219999999) * sf3f)), ((-sf49.y) * 1.25)));
}
else
{
if ((sf3c.z > 0.0))
{
float s1505 = ((sf3c.y - 1.32500005) / 0.0500000007);
(sf6b = (((exp((-(s1505 * s1505))) * smoothstep(0.135000005, 0.0299999993, sf3d)) + ((0.899999976 * smoothstep(0.0240000002, 0.00600000005, sf3d)) * smoothstep(1.24000001, 1.14999998, sf3c.y))) + ((0.400000006 * smoothstep(0.0500000007, 0.00999999978, sf3d)) * smoothstep(1.05999994, 0.99000001, sf3c.y))));
(sf6c = vec2_ctor(((sf49.x * 1.0) + ((sf3f * (sf3c.y - 1.33000004)) * 0.5)), (-sf3c.y)));
}
}
}
(sf6b *= sf3a.z);
float2 sf6d = (sf6c * float2(560.0, 105.0));
float sf6e = (1.0 - smoothstep(0.219999999, 0.649999976, (fwidth(sf6d.x) * exp2(_uuScarto))));
float sf6f = max(f_peli(sf6d, (sf6b * 0.850000024)), f_peli(((sf6d * 1.23000002) + 40.0), (sf6b * 0.600000024)));
float3 sf70 = (f_tinta(5.0).xyz * 0.550000012);
float s1416 = {0};
if ((sf3c.y < 0.800000012))
{
(s1416 = 0.400000006);
}
else
{
(s1416 = 0.519999981);
}
(sf38 = lerp(sf38, sf70, (((sf6f * s1416) * sf6e) * sf3e)));
(sf38 = lerp(sf38, lerp(sf70, sf38, 0.550000012), ((sf6b * 0.159999996) * smoothstep(1.39999998, 3.0, sf39))));
(sc9f += ((sf6f * 9.99999975e-05) * sf6e));
(sc9a += ((0.100000001 * sf6f) * sf6e));
}
}
bool s1418 = sf3b;
if (s1418)
{
(s1418 = (sf3a.y > 0.5));
}
bool s1417 = s1418;
if (s1417)
{
(s1417 = (!sf40));
}
if (s1417)
{
float sf71 = {1.0};
float sf72 = smoothstep(-0.0299999993, 0.0299999993, sf3c.z);
float2 sf73 = vec2_ctor(sf3d, sf3c.y);
if ((sf3c.z > 0.0))
{
float sf74 = max(max(((1.20200002 + (0.0260000005 * smoothstep(0.115000002, 0.150000006, sf3d))) - sf3c.y), (sf3c.y - ((1.34200001 - (0.0299999993 * smoothstep(0.0549999997, 0.0, sf3d))) - (0.419999987 * max(0.0, (sf3d - 0.109999999)))))), -1.0);
(sf71 = lerp(max((1.22599995 - sf3c.y), (sf3c.y - 1.26199996)), sf74, ((sf72 * 2.0) - 1.0)));
}
else
{
(sf71 = max((1.22599995 - sf3c.y), (sf3c.y - 1.26199996)));
}
bool s1419 = (sf3c.y > 1.25999999);
if (s1419)
{
(s1419 = (_uvCav < -5.0));
}
if (s1419)
{
float2 s141a = {0, 0};
if ((sf3c.z > 0.0))
{
(s141a = float2(0.0979999974, 1.32500005));
}
else
{
(s141a = float2(0.100000001, 1.26199996));
}
(sf71 = min(sf71, (f_segmento(sf73, s141a, float2(0.122000001, 1.53999996)) - 0.00549999997)));
}
(sf72 = smoothstep(-0.075000003, 0.075000003, sf3c.z));
float sf75 = max(((sf3c.y - 0.967999995) + (0.00999999978 * smoothstep(0.119999997, 0.0, sf3d))), ((lerp(0.791000009, 0.799000025, sf72) + (lerp(0.620000005, 0.720000029, sf72) * max(0.0, (sf3d - 0.0299999993)))) - sf3c.y));
(sf71 = min(sf71, sf75));
if ((_uvCav > -5.0))
{
(sf38 *= (1.0 - (0.300000012 * smoothstep(0.00600000005, 0.0, sf71))));
(sf71 += 0.00700000022);
}
float sf76 = max((fwidth(sf71) * exp2(_uuScarto)), 0.000250000012);
float sf77 = smoothstep(sf76, (-sf76), sf71);
float4 sf78 = f_grezza(50.0);
float3 sf79 = f_lin_float4(sf78);
float3 sf7a = f_lin_float4(f_grezza(51.0));
float3 sf7b = lerp(sf79, sf7a, (smoothstep(-0.0299999993, 0.0299999993, (sin(((sf3c.x + sf3c.y) * 138.0)) * 0.5)) * step(0.5, sf78.w)));
float sf7c = (1.0 - smoothstep(0.300000012, 1.20000005, ((fwidth(sf49.x) * exp2(_uuScarto)) * 1000.0)));
float sf7d = ((sin((sf49.x * 5200.0)) * 0.5) + 0.5);
(sf7b *= (0.899999976 + ((0.100000001 * sf7d) * sf7c)));
float sf7e = smoothstep(-0.00499999989, -0.00419999985, sf71);
float sf7f = (smoothstep(0.000600000028, 0.000199999995, abs((sf71 + 0.0046000001))) * step(0.300000012, frac(((sf49.x + sf49.y) * 330.0))));
(sf7b = lerp(sf7b, (sf79 * 0.860000014), sf7e));
(sf7b *= (1.0 - ((0.300000012 * sf7f) * sf7c)));
(sf38 *= (1.0 - ((0.219999999 * smoothstep(0.00449999981, 0.0, sf71)) * (1.0 - sf77))));
(sf38 = lerp(sf38, sf7b, sf77));
(sc9a = lerp(sc9a, 0.550000012, sf77));
(sc9f = lerp(sc9f, ((((0.00100000005 * smoothstep(0.0, -0.00159999996, sf71)) + (0.00039999999 * sf7e)) - ((0.000300000014 * sf7f) * sf7c)) + ((5.99999985e-05 * sf7d) * sf7c)), sf77));
}
bool s141b = sf3b;
if (s141b)
{
(s141b = (sf3a.x > 0.0199999996));
}
if (s141b)
{
(sc9a -= ((0.129999995 * sf3a.x) * smoothstep(0.349999994, 0.75, f_onde(((sf3c.xy * 34.0) + (sf3c.z * 23.0))))));
float2 sf80 = (sf49 * float2(170.0, 140.0));
float2 sf81 = floor(sf80);
float2 sf82 = ((frac(sf80) - 0.5) - ((vec2_ctor(f_caso((sf81 + 6.0)), f_caso((sf81 + 9.0))) - 0.5) * 0.5));
float sf83 = step(0.930000007, f_caso((sf81 + 13.0)));
float sf84 = length((sf82 * float2(1.14999998, 0.850000024)));
float sf85 = (0.100000001 + (0.200000003 * f_caso((sf81 + 27.0))));
float sf86 = (((sf83 * smoothstep(sf85, (sf85 * 0.600000024), sf84)) * sf3e) * (1.0 - smoothstep(0.200000003, 0.699999988, (fwidth(sf80.x) * exp2(_uuScarto)))));
(sc9a = lerp(sc9a, 0.140000001, sf86));
}
}
void f_elastico(inout float3 sf88)
{
float sf89 = _uvRest.y;
float sf8a = atan_emu(_uvRest.x, _uvRest.z);
float sf8b = max((fwidth(sf89) * exp2(_uuScarto)), ((fwidth(sf8a) * exp2(_uuScarto)) * 0.150000006));
float sf8c = (1.0 - smoothstep(0.000600000028, 0.00219999999, sf8b));
float sf8d = smoothstep(0.952000022, 0.953499973, sf89);
float sf8e = ((sin(((sf8a * 95.0) + (1.5 * sin((sf8a * 23.0))))) * 0.5) + 0.5);
(sf88 *= (1.0 - (((0.159999996 * sf8d) * sf8e) * sf8c)));
(sc9f += (((sf8d * sf8e) * 0.000899999985) * sf8c));
float sf8f = max(smoothstep(0.000699999975, 0.000300000014, abs((sf89 - 0.953999996))), smoothstep(0.000699999975, 0.000300000014, abs((sf89 - 0.967999995))));
(sf8f = (max(sf8f, smoothstep(0.000699999975, 0.000300000014, abs((sf89 - 0.633000016)))) * step(0.349999994, frac((sf8a * 62.0)))));
(sf88 = lerp(sf88, ((sf88 * 1.70000005) + 0.0599999987), ((sf8f * sf8c) * 0.600000024)));
(sc9f -= ((sf8f * 0.000199999995) * sf8c));
(sf88 *= (1.0 - ((0.25 * smoothstep(0.00120000006, 0.0, abs((sf89 - 0.951499999)))) * sf8c)));
if ((_uvRest.z > 0.0))
{
float sf90 = _uvRest.x;
float sf91 = min(f_segmento(_uvRest.xy, float2(-0.00400000019, 0.964999974), vec2_ctor(-0.0199999996, (0.904999971 + (0.00400000019 * sin((sf90 * 300.0)))))), f_segmento(_uvRest.xy, float2(0.00400000019, 0.964999974), vec2_ctor(0.0160000008, (0.89200002 + (0.00400000019 * sin((sf90 * 260.0)))))));
(sf91 = min(sf91, abs((length(((_uvRest.xy - float2(0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
(sf91 = min(sf91, abs((length(((_uvRest.xy - float2(-0.0120000001, 0.959999979)) * float2(1.0, 1.70000005))) - 0.00999999978))));
float sf92 = max((fwidth(sf91) * exp2(_uuScarto)), 0.000199999995);
float sf93 = smoothstep((0.00209999993 + sf92), (0.00209999993 - sf92), sf91);
(sf88 *= (1.0 - ((0.300000012 * smoothstep(0.00499999989, 0.00209999993, sf91)) * (1.0 - sf93))));
(sf88 = lerp(sf88, (float3(0.779999971, 0.769999981, 0.730000019) * (0.819999993 + ((0.180000007 * sin(((sf89 + sf90) * 2600.0))) * sf8c))), sf93));
(sc9f = lerp(sc9f, (0.00109999999 * sqrt(max(0.0, (1.0 - ((sf91 * sf91) / 4.80000017e-06))))), sf93));
}
}
float f_dirndl(inout float3 sf95, in float3 sf96, in float3 sf97, in float sf98)
{
float3 sf99 = _uvRest;
float sf9a = abs(sf99.x);
float sf9b = (abs(atan_emu(sf99.x, (sf99.z + 0.00499999989))) / 1.57079995);
float sf9c = step(0.0, sf99.z);
float sf9d = sf99.y;
float sf9e = {0.0};
if ((sf99.z < 0.0))
{
(sf9b = (2.0 - sf9b));
}
float sf9f = max((fwidth(sf9d) * exp2(_uuScarto)), max((fwidth(sf9a) * exp2(_uuScarto)), 0.000199999995));
float sfa0 = (1.0 - smoothstep(0.00039999999, 0.00159999996, sf9f));
float s1506 = (sf9b / 0.340000004);
float sfa1 = (1.29100001 + (0.0439999998 * (1.0 - exp((-(s1506 * s1506))))));
float sfa2 = (lerp(0.181999996, 0.166999996, smoothstep(1.23500001, 1.29999995, sf9d)) + (0.200000003 * smoothstep(1.14999998, 1.10000002, sf9d)));
float s141c = {0};
if ((sf9d > 1.01999998))
{
(s141c = max((sf9d - sfa1), (sf9a - sfa2)));
}
else
{
(s141c = -1.0);
}
float sfa3 = s141c;
float sfa4 = smoothstep((-sf9f), sf9f, sfa3);
(sf95 = lerp(sf95, sf97, sfa4));
float sfa5 = smoothstep((0.00340000005 + sf9f), (0.00340000005 - sf9f), abs((sfa3 + 0.00340000005)));
(sf95 = lerp(sf95, (sf96 * 0.920000017), sfa5));
(sf9e += ((0.00109999999 * smoothstep(0.00439999998, 0.00100000005, abs((sfa3 + 0.00340000005)))) - ((0.000600000028 * smoothstep(0.00400000019, 0.0, sfa3)) * sfa4)));
(sf95 *= (1.0 - (((0.300000012 * smoothstep(0.00499999989, 0.0, sfa3)) * sfa4) * (1.0 - sfa5))));
float sfa6 = (smoothstep(0.00449999981, 0.0, abs((sfa3 - 0.0120000001))) * sfa4);
(sf9e += ((((sfa6 * 0.00079999998) * (0.5 + (0.5 * sin((sf99.x * 900.0))))) * sfa0) * step(sf9a, (sfa2 - 0.0120000001))));
float sfa7 = (((1.0 - sfa4) * (1.0 - sfa5)) * step(1.03600001, sf9d));
if ((sfa7 > 0.0))
{
float sfa8 = (sf9a - (0.0659999996 + (0.0350000001 * smoothstep(1.05999994, 1.26999998, sf9d))));
(sf9e -= ((0.000699999975 * smoothstep(0.00159999996, 0.0, abs(sfa8))) * sfa7));
(sf95 *= (1.0 - (((0.219999999 * smoothstep(0.00139999995, 0.0, abs(sfa8))) * sfa7) * (0.400000006 + (0.600000024 * sfa0)))));
bool s141d = (sf9c > 0.5);
if (s141d)
{
(s141d = (sf9a < 0.0500000007));
}
if (s141d)
{
float sfa9 = smoothstep((0.0205000006 + sf9f), (0.0205000006 - sf9f), sf9a);
(sf95 = lerp(sf95, (sf95 * 0.620000005), (sfa9 * sfa7)));
float sfaa = smoothstep((0.00240000011 + sf9f), (0.00240000011 - sf9f), abs((sf9a - 0.0225000009)));
(sf95 = lerp(sf95, (sf96 * 0.920000017), (sfaa * sfa7)));
(sf9e += ((0.000899999985 * smoothstep(0.00319999992, 0.00079999998, abs((sf9a - 0.0225000009)))) * sfa7));
float sfab = ((sf9d - 1.05200005) / 0.0344999991);
float sfad = frac(sfab);
float sfae = (step(0.0, sfab) * step(sfab, 6.0));
if ((sfae > 0.5))
{
float sfaf = abs((sf99.x - lerp(-0.0270000007, 0.0270000007, sfad)));
float sfb0 = abs((sf99.x - lerp(0.0270000007, -0.0270000007, sfad)));
float sfb1 = (min(sfaf, sfb0) * 0.819999993);
float sfb2 = (smoothstep((0.00170000002 + sf9f), (0.00170000002 - sf9f), sfb1) * step(sf9a, 0.0270000007));
float s141e = {0};
if ((sfaf < sfb0))
{
(s141e = sf99.x);
}
else
{
(s141e = (-sf99.x));
}
float sfb3 = (0.800000012 + ((0.280000001 * sin(((sf99.y + s141e) * 3400.0))) * sfa0));
(sf95 *= (1.0 - (((0.400000006 * smoothstep(0.00419999985, 0.00150000001, sfb1)) * (1.0 - sfb2)) * step(sf9a, 0.0280000009))));
(sf95 = lerp(sf95, (((sf96 * 1.25) * sfb3) + 0.0199999996), sfb2));
(sf9e += ((0.00139999995 * sqrt(max(0.0, (1.0 - ((sfb1 * sfb1) / 2.90000003e-06))))) * sfb2));
}
float sfb4 = length(vec2_ctor((sf9a - 0.0274999999), ((sfad - step(0.5, sfad)) * 0.0344999991)));
float sfb5 = (step(-0.300000012, sfab) * step(sfab, 6.30000019));
float sfb6 = (smoothstep((0.00359999994 + sf9f), (0.00359999994 - sf9f), sfb4) * sfb5);
(sf95 = lerp(sf95, float3(0.620000005, 0.579999983, 0.5), sfb6));
(sf95 = lerp(sf95, float3(0.0299999993, 0.0299999993, 0.0299999993), (smoothstep((0.00150000001 + sf9f), (0.00150000001 - sf9f), sfb4) * sfb5)));
(sf9e += ((0.00100000005 * smoothstep(0.00120000006, 0.0, abs((sfb4 - 0.00260000001)))) * sfb5));
(sc9a = lerp(sc9a, 0.349999994, sfb6));
}
}
float sfb7 = (sf9b - lerp(0.234999999, 0.514999986, clamp(((1.03499997 - sf9d) / 0.504999995), 0.0, 1.0)));
float sfb8 = (0.150000006 + (0.215000004 * pow(clamp(((1.02999997 - sf9d) / 0.529999971), 0.0, 1.0), 0.720000029)));
float sfb9 = max(((sfb7 * 1.57079995) * sfb8), (0.527999997 - sf9d));
float sfba = max((fwidth(sfb9) * exp2(_uuScarto)), 0.000300000014);
bool s141f = (sf9c > 0.5);
if (s141f)
{
(s141f = (sf9d < 1.00999999));
}
if (s141f)
{
float3 sfbb = sf95;
float sfbc = (1.0 - smoothstep((-sfba), sfba, sfb9));
(sf95 = lerp((sf95 * (1.0 - (0.300000012 * (1.0 - smoothstep(0.0, 0.00999999978, sfb9))))), sf96, sfbc));
(sf9e += (0.00120000006 * (1.0 - smoothstep(-0.00150000001, 0.00150000001, sfb9))));
float sfbd = (1.0 - smoothstep(0.000500000024, 0.00179999997, sfba));
(sf95 *= (1.0 - ((0.219999999 * (1.0 - smoothstep(0.0, 0.00120000006, abs((sfb9 + 0.0109999999))))) * sfbd)));
(sf95 = lerp(sf95, min(float3(1.0, 1.0, 1.0), ((sf95 * 1.5) + 0.0399999991)), ((((1.0 - smoothstep(0.00039999999, 0.000899999985, abs((sfb9 + 0.0092000002)))) * step(0.400000006, frac(((sf99.x + sf9d) * 210.0)))) * sfbd) * 0.699999988)));
float sfbe = ((sfbc * (1.0 - smoothstep(0.00100000005, (0.00499999989 + sfba), abs((sfb9 + 0.00499999989))))) * (1.0 - smoothstep(0.00499999989, 0.0120000001, sfba)));
(sf95 *= (1.0 + (0.140000001 * sfbe)));
(sf9e += (0.000549999997 * sfbe));
bool s1420 = (sf9d > 0.540000021);
if (s1420)
{
(s1420 = (sf9d < 0.620000005));
}
if (s1420)
{
float sfbf = abs((sf9d - 0.578000009));
float sfc0 = (1.0 - smoothstep(0.00120000006, 0.00449999981, sf9f));
float sfc1 = (1.0 - smoothstep(0.00449999981, 0.0109999999, sf9f));
float sfc2 = ((sfbc * smoothstep(0.0130000003, 0.0240000002, (-sfb9))) * sfc1);
float sfc3 = (sfc2 * (1.0 - smoothstep((0.0130000003 - sf9f), (0.0130000003 + sf9f), sfbf)));
float sfc4 = (1.0 - smoothstep(0.000449999992, (0.00115000003 + sf9f), abs((sfbf - 0.0109999999))));
float sfc5 = (abs((frac(((sf99.x / 0.0280000009) + 0.5)) - 0.5)) * 0.0280000009);
float sfc6 = ((sfc5 * 0.639999986) + sfbf);
float sfc7 = (1.0 - smoothstep(0.000479999988, (0.00135000004 + sf9f), abs((sfc6 - 0.00760000013))));
float sfc8 = (1.0 - smoothstep(0.00100000005, (0.00200000009 + sf9f), sfc6));
float sfc9 = ((sfc3 * sfc0) * max(sfc4, max(sfc7, sfc8)));
(sf95 *= (1.0 - (0.180000007 * sfc3)));
(sf95 = lerp(sf95, sf97, (0.639999986 * sfc9)));
float sfca = (sfc3 * (1.0 - sfc0));
float sfcb = (sfca * (1.0 - smoothstep((0.00499999989 - sf9f), (0.00499999989 + sf9f), sfbf)));
(sf95 = lerp(sf95, sfbb, (0.340000004 * sfca)));
(sf95 = lerp(sf95, sf97, (0.400000006 * sfcb)));
(sf9e += ((0.000319999992 * sfc3) + (0.000479999988 * sfc9)));
}
float sfcc = (smoothstep(0.944999993, 1.0, sf9d) * sfbc);
(sf9e += ((sfcc * 0.00159999996) * sin(((sf99.x * 420.0) + (2.0 * sin((sf99.x * 90.0)))))));
(sf95 *= (1.0 - (((0.119999997 * sfcc) * (0.5 + (0.5 * sin(((sf99.x * 420.0) + (2.0 * sin((sf99.x * 90.0)))))))) * sfa0)));
}
float sfcd = (abs((sf9d - 1.01800001)) - 0.0185000002);
float s1421 = {0};
if ((sf9a < 0.200000003))
{
(s1421 = smoothstep(sf9f, (-sf9f), sfcd));
}
else
{
(s1421 = 0.0);
}
float sfce = s1421;
(sf95 *= (1.0 - (((0.300000012 * smoothstep(0.00700000022, 0.0, sfcd)) * step(0.0, sfcd)) * step(sf9a, 0.200000003))));
(sf95 = lerp(sf95, (sf96 * 0.899999976), sfce));
(sf9e += ((0.00179999997 * smoothstep(0.00120000006, -0.00159999996, sfcd)) * step(sf9a, 0.200000003)));
(sf95 = lerp(sf95, min(float3(1.0, 1.0, 1.0), ((sf96 * 1.35000002) + 0.0299999993)), ((((sfce * smoothstep(0.000899999985, 0.00039999999, abs((sfcd + 0.00350000011)))) * step(0.400000006, frac((atan_emu(sf99.x, sf99.z) * 32.0)))) * sfa0) * 0.699999988)));
return (sf9e * sf98);
}
float f_cappuccio(inout float3 sfd0, in float sfd1, in bool sfd2, in float sfd3)
{
float sfd4 = ((_uvUvp.x - 0.200000003) / 0.519999981);
float sfd5 = ((_uvUvp.y - 0.0359999985) / 0.209999993);
float sfd6 = (sfd4 * 660.0);
float sfd7 = (sfd5 * 275.0);
float sfd8 = {0.0};
float sfd9 = (abs((abs((sfd4 - 0.5)) - lerp(0.155000001, 0.100000001, sfd5))) * 660.0);
float sfda = step(0.419999987, frac((sfd7 * 0.300000012)));
float sfdb = step(0.419999987, frac((sfd6 * 0.300000012)));
float sfdc = max((fwidth(sfd6) * exp2(_uuScarto)), (fwidth(sfd7) * exp2(_uuScarto)));
float sfdd = (sfd3 * (1.0 - smoothstep(0.5, 1.60000002, sfdc)));
float sfde = exp((((-sfd9) * sfd9) / 1.60000002));
float s1507 = ((sfd9 - 3.20000005) / 2.4000001);
float sfdf = exp((-(s1507 * s1507)));
float sfe0 = (smoothstep(0.75, 0.300000012, abs((sfd9 - 4.19999981))) * sfda);
(sfd8 += (((-0.00109999999 * sfde) + (0.000500000024 * sfdf)) + ((0.000349999988 * sfe0) * sfdd)));
(sfd0 *= (1.0 - ((0.379999995 * sfde) * sfd3)));
(sfd0 = lerp(sfd0, ((sfd0 * 1.5) + 0.0199999996), ((sfe0 * sfdd) * 0.75)));
float sfe1 = (sfd7 - 21.0);
float sfe2 = exp((((-sfe1) * sfe1) / 1.5));
float sfe3 = (smoothstep(0.75, 0.300000012, abs((sfe1 - 3.0))) * sfdb);
float s1508 = ((sfd7 - 9.0) / 5.0);
float sfe4 = exp((-(s1508 * s1508)));
(sfd8 += (((-0.000899999985 * sfe2) + ((0.000899999985 * sfe4) * (0.850000024 + (0.150000006 * sin(((sfd6 * 0.550000012) + (3.0 * f_onde(vec2_ctor((sfd6 * 0.0399999991), 3.0))))))))) + ((0.000349999988 * sfe3) * sfdd)));
(sfd0 *= (1.0 - ((0.340000004 * sfe2) * sfd3)));
(sfd0 = lerp(sfd0, ((sfd0 * 1.5) + 0.0199999996), ((sfe3 * sfdd) * 0.75)));
float sfe5 = (f_onde(vec2_ctor((sfd7 * 0.0850000009), ((sfd9 * 0.0199999996) + 7.0))) - 0.5);
float sfe6 = (f_onde(vec2_ctor((sfd6 * 0.0949999988), (sfd7 * 0.0199999996))) - 0.5);
(sfd8 += (((0.00159999996 * sfe5) * exp(((-sfd9) / 11.0))) + ((0.00139999995 * sfe6) * exp(((-abs(sfe1)) / 9.0)))));
if ((sfd1 > 0.5))
{
float2 sfe7 = (vec2_ctor(sfd6, sfd7) * 0.550000012);
(sfd0 *= (1.0 - (((0.100000001 * sfdd) * sin((sfe7.x * 6.28299999))) * sin((sfe7.y * 6.28299999)))));
float2 sfe8 = (abs(vec2_ctor((sfd6 - 330.0), (sfd7 - 236.0))) - float2(15.0, 8.0));
float sfe9 = smoothstep(0.600000024, -0.600000024, max(sfe8.x, sfe8.y));
(sfd0 = lerp(sfd0, float3(0.0350000001, 0.0350000001, 0.0350000001), sfe9));
(sfd0 = lerp(sfd0, float3(0.550000012, 0.550000012, 0.550000012), ((((sfe9 * sfdd) * step(0.5, f_onde(vec2_ctor((sfd6 * 0.899999976), (floor((sfd7 * 0.280000001)) * 9.0))))) * step(abs((sfd7 - 236.0)), 4.5)) * step(abs((sfd6 - 330.0)), 11.0))));
}
return (sfd8 * sfd3);
}
float3 f_testaModello_float4(in float3 sfef, inout float4 sff0)
{
float sff1 = step(0.899999976, sff0.y);
float sff2 = step(0.449999988, sff0.w);
float sff3 = step(0.100000001, (sff0.w - (0.5 * sff2)));
float s1422 = {0};
if ((sff1 > 0.5))
{
(s1422 = 1.24000001);
}
else
{
(s1422 = (1.0 + (0.25 * sff0.y)));
}
float sff4 = s1422;
(sff0.y = sff1);
(sff0.w = sff2);
(sfef.z -= (0.0299999993 * sff3));
(sfef.y = (1.54999995 + (((sfef.y + (0.0500000007 * sff1)) - 1.54999995) / sff4)));
(sfef.xz /= sff4);
(sfef.y = (1.65999997 + ((sfef.y - 1.65999997) / (1.0 - (0.0350000001 * sff0.x)))));
(sfef.x /= (1.0 - (0.0450000018 * sff0.x)));
return sfef;
}
float f_attaccatura(in float sff6, in float sff7)
{
if ((sff6 < 50.0))
{
return (((1.75199997 + (0.00300000003 * cos((sff6 * 0.100000001)))) + ((sff7 * 0.0299999993) * smoothstep(10.0, 34.0, sff6))) - ((0.0240000002 * smoothstep(32.0, 50.0, sff6)) * (1.0 - (sff7 * 0.5))));
}
if ((sff6 < 65.0))
{
return lerp((1.72809994 + (sff7 * 0.0419999994)), 1.66400003, smoothstep(50.0, 65.0, sff6));
}
if ((sff6 < 98.0))
{
return lerp(1.66400003, 1.70050001, smoothstep(73.0, 83.0, sff6));
}
return lerp(1.70050001, 1.58800006, smoothstep(96.0, 122.0, sff6));
}
float f_roughnessToMip(const float sffc)
{
float sffd = clamp(sffc, 0.0, 1.0);
return ((5.0 * sffd) * (2.0 - sffd));
}
float3 f_getIBLIrradiance(const float3 sfff)
{
float3 s1000 = f_transformNormalByInverseViewMatrix(sfff, _uviewMatrix);
float4 s1001 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s1000), 5.0);
return ((3.14159274 * s1001.xyz) * _uenvMapIntensity);
}
float3 f_getIBLRadiance(const float3 s1003, const float3 s1004, const float s1005)
{
float3 s1006 = reflect((-s1003), s1004);
(s1006 = normalize(lerp(s1006, s1004, f_pow4(s1005))));
(s1006 = f_transformDirectionByInverseViewMatrix(s1006, _uviewMatrix));
float4 s1007 = gl_textureCubeLod(_uenvMap, mul(transpose(_uenvMapRotation), s1006), f_roughnessToMip(s1005));
return (s1007.xyz * _uenvMapIntensity);
}
float3 f_cieloVerso(in float3 s1028)
{
float s1029 = (dot(s1028.xz, _uuSoleA) / max(length(s1028.xz), 9.99999975e-05));
float3 s102a = gl_texture2DLod(_uuCieloT, vec2_ctor(((sqrt(max(0.0, (0.5 - (0.5 * s1029)))) * 0.96875) + 0.015625), ((sqrt(max(s1028.y, 0.0)) * 0.96875) + 0.015625)), 0.0).xyz;
float s102b = smoothstep(0.0399999991, 0.550000012, s1028.y);
return (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(dot(s102a, float3(0.212599993, 0.715200007, 0.0722000003))), s102a, (1.0 + (0.620000005 * s102b)))) * (1.0 + (0.239999995 * s102b)));
}
float f_nubeSopra(in float2 s1032)
{
float2 s1033 = ((s1032 + _uuNubiDove.xy) * _uuNubiDove.w);
float s1034 = gl_texture2DLod(_uuNubi, s1033, 1.5).x;
float s1423 = {0};
if ((_uuFine > 1.5))
{
(s1423 = gl_texture2DLod(_uuNubi, ((mul(transpose(float2x2(0.370000005, 0.930000007, -0.930000007, 0.370000005)), s1033) * 0.430000007) + 0.370000005), 1.0).y);
}
else
{
(s1423 = s1034);
}
return ((s1034 * 0.680000007) + (s1423 * 0.319999993));
}
float3 f_aria_(in float3 s1036)
{
float s1037 = length(_uvFoschiaDir);
bool s1425 = (_uuPiani.x > 0.00999999978);
if (s1425)
{
(s1425 = (s1037 > _uuPiani.y));
}
bool s1424 = s1425;
if (s1424)
{
(s1424 = (s1037 < 240.0));
}
if (s1424)
{
(s1036 = lerp(s1036, (((_uuCubo[2] * 0.620000005) + (_uuRimbalzo * 0.379999995)) * 0.318300009), (((_uuPiani.x * _uuPiani.w) * (1.0 - exp(((_uuPiani.y - s1037) * _uuPiani.z)))) * (1.0 - smoothstep(90.0, 240.0, s1037)))));
}
if (((s1037 * ((_uuRay.z + _uuAria.x) + (_uuAria.y * 3.0))) < 0.00400000019))
{
return s1036;
}
float3 s1038 = (_uvFoschiaDir / max(s1037, 0.00100000005));
float s1039 = (_uvFoschiaDir.y / _uuAria.z);
float s103a = exp(((-max((_ucameraPosition.y - _uuAria.w), (-_uuAria.z))) / _uuAria.z));
float s1426 = {0};
if ((abs(s1039) < 0.00100000005))
{
(s1426 = s103a);
}
else
{
(s1426 = ((s103a * (1.0 - exp((-clamp(s1039, -30.0, 30.0))))) / s1039));
}
float s103b = s1426;
float s103c = (_uuAria.x + (_uuAria.y * min(s103b, 3.0)));
float3 s103d = exp(((-s1037) * (_uuRay + s103c)));
float3 s103e = f_cieloVerso(vec3_ctor(s1038.x, max(s1038.y, 0.0350000001), s1038.z));
(s103e = lerp(s103e, (dot(s103e, float3(0.212599993, 0.715200007, 0.0722000003)) * float3(0.985000014, 1.0, 1.02499998)), min(0.850000024, (s103c * 700.0))));
return ((s1036 * s103d) + (s103e * (1.0 - s103d)));
}
float f_ombraGrande(in float3 s1040)
{
float s1041 = {1.0};
float2 s1042 = ((s1040.xz - _uuMontiDove.x) / _uuMontiDove.y);
bool s1427 = (_uuMontiDove.z > 0.0);
if (s1427)
{
(s1427 = (max(abs((s1042.x - 0.5)), abs((s1042.y - 0.5))) < 0.497999996));
}
if (s1427)
{
float s1043 = (gl_texture2DLod(_uuMonti, s1042, 0.0).x - s1040.y);
(s1041 -= (_uuMontiDove.z * smoothstep(_uuMontiDove.w, (_uuMontiDove.w * 4.19999981), s1043)));
}
if ((_uuNubiQ.z > 0.0))
{
float2 s1044 = (s1040.xz + ((_uuSoleV.xz / max(_uuSoleV.y, 0.119999997)) * (_uuNubiDove.z - s1040.y)));
(s1041 *= (1.0 - (_uuNubiQ.z * smoothstep(_uuNubiQ.x, _uuNubiQ.y, f_nubeSopra(s1044)))));
}
return s1041;
}
float3 f_luceCielo(in float3 s1046, in float s1047)
{
float3 s1048 = (s1046 * s1046);
float3 s1428 = {0, 0, 0};
if ((s1046.x > 0.0))
{
(s1428 = _uuCubo[0]);
}
else
{
(s1428 = _uuCubo[1]);
}
float3 s1429 = {0, 0, 0};
if ((s1046.y > 0.0))
{
(s1429 = _uuCubo[2]);
}
else
{
(s1429 = _uuCubo[3]);
}
float3 s142a = {0, 0, 0};
if ((s1046.z > 0.0))
{
(s142a = _uuCubo[4]);
}
else
{
(s142a = _uuCubo[5]);
}
float3 s1049 = (((s1048.x * s1428) + (s1048.y * s1429)) + (s1048.z * s142a));
return (s1049 + ((_uuRimbalzo * (0.5 - (0.5 * s1046.y))) * (0.300000012 + (0.699999988 * s1047))));
}
float3 f_luceCase(in float3 s104b, in float3 s104c)
{
float3 s104d = {0.0, 0.0, 0.0};
{ for(int s104e = {0}; (s104e < 4); (s104e++))
{
float3 s104f = (_uuCase[int_ctor(clamp(float_ctor_int(s104e), 0.0, 3.0))].xyz - s104b);
float s1050 = dot(s104f, s104f);
float s1051 = max(_uuCase[int_ctor(clamp(float_ctor_int(s104e), 0.0, 3.0))].w, 0.00999999978);
float s1052 = (s1050 / (s1051 * s1051));
(s104d += (((float3(1.0, 0.600000024, 0.25999999) * (0.349999994 + (0.649999976 * max(0.0, (dot(s104c, s104f) / sqrt((s1050 + 1.0))))))) * step(0.0199999996, _uuCase[int_ctor(clamp(float_ctor_int(s104e), 0.0, 3.0))].w)) / (1.0 + (s1052 * (1.0 + (s1052 * (0.400000006 + s1052)))))));
}
}
return s104d;
}
float3 f_luceLumi(in float3 s1054, in float3 s1055)
{
float3 s1056 = {0.0, 0.0, 0.0};
{ for(int s1057 = {0}; (s1057 < 8); (s1057++))
{
float4 s1058 = _uuLumi[int_ctor(clamp(float_ctor_int(s1057), 0.0, 7.0))];
if ((s1058.w <= 0.0))
{
break;
}
float3 s1059 = (s1058.xyz - s1054);
float s105a = dot(s1059, s1059);
float s105b = (s105a / (s1058.w * s1058.w));
if ((s105b > 30.0))
{
continue;
}
float4 s105c = _uuLumiC[int_ctor(clamp(float_ctor_int(s1057), 0.0, 7.0))];
(s1059 /= sqrt((s105a + 0.00400000019)));
float s105d = (1.0 - (s105b / 30.0));
(s1056 += (s105c.xyz * (((((0.100000001 + (0.899999976 * max(0.0, dot(s1055, s1059)))) * lerp(1.0, smoothstep(-0.0500000007, 0.449999988, s1059.y), s105c.w)) * s105d) * s105d) / (1.0 + (s105b * (1.0 + (s105b * 0.349999994)))))));
}
}
return s1056;
}
void f_insieme_(inout float3 s1060, inout float s1061, inout float s1062, inout float3 s1063)
{
float3 s1064 = (_ucameraPosition + _uvFoschiaDir);
(s1022 = f_ombraGrande(s1064));
if (((_uuMateria.x + _uuMateria.y) <= 0.0))
{
return;
}
float3 s1065 = normalize(mul(s1063, transpose(mat3_ctor(_uviewMatrix))));
float s1066 = (1.0 - smoothstep(60.0, 140.0, _uvFogDepth));
if ((_uuMateria.x > 0.0))
{
float s1067 = _uuMateria.x;
float s1068 = max(s1060.x, max(s1060.y, s1060.z));
float s1069 = min(s1060.x, min(s1060.y, s1060.z));
float s106a = ((s1068 - s1069) / max(s1068, 0.00100000005));
float s106b = dot(s1060, float3(0.212599993, 0.715200007, 0.0722000003));
float3 s106c = lerp(s1060, vec3_ctor(s106b), (0.0299999993 + ((0.109999999 * smoothstep(0.620000005, 1.0, s106a)) * smoothstep(0.0500000007, 0.400000006, s1068))));
(s106c = ((min(s106c, float3(1.0, 1.0, 1.0)) * 0.860000014) + 0.0140000004));
bool s142b = (s1066 > 0.0);
if (s142b)
{
(s142b = (_uuFine > 0.5));
}
if (s142b)
{
float2 s142c = {0, 0};
if ((abs(s1065.y) > 0.699999988))
{
(s142c = s1064.xz);
}
else
{
float s142d = {0};
if ((abs(s1065.x) > abs(s1065.z)))
{
(s142d = s1064.z);
}
else
{
(s142d = s1064.x);
}
(s142c = vec2_ctor(s142d, s1064.y));
}
float2 s106d = s142c;
float4 s106e = f_texture2D(_uuPolvere, (s106d * 0.370000005));
float4 s106f = f_texture2D(_uuPolvere, ((s106d * float2(1.89999998, 0.159999996)) + 0.310000002));
float s1070 = (1.0 - smoothstep(0.300000012, 0.600000024, abs(s1065.y)));
(s106c *= (1.0 + (s1066 * ((((s106e.x - 0.5) * 0.100000001) + ((s106e.z - 0.5) * 0.0700000003)) - ((s1070 * smoothstep(0.560000002, 0.800000012, s106f.y)) * 0.0199999996)))));
(s1061 = clamp((s1061 + (((s1066 * (s106e.w - 0.5)) * 0.159999996) * step(0.119999997, s1061))), 0.0399999991, 1.0));
}
(s1060 = lerp(s1060, s106c, s1067));
bool s142e = (s1062 < 0.5);
if (s142e)
{
(s142e = (s1061 > 0.119999997));
}
if (s142e)
{
(s1061 = lerp(s1061, max(s1061, 0.340000004), s1067));
}
}
float s1071 = {0.0};
float s1072 = {0.0};
float s1073 = {0.0};
float2 s1074 = {0.0, 0.0};
bool s1430 = (_uuOrmeDove.w > 0.0);
if (s1430)
{
(s1430 = (s1065.y > 0.600000024));
}
bool s142f = s1430;
if (s142f)
{
(s142f = (max(abs((s1064.x - _uuOrmeDove.x)), abs((s1064.z - _uuOrmeDove.y))) < ((_uuOrmeDove.z * 0.5) - 0.5)));
}
if (s142f)
{
float2 s1075 = (s1064.xz / _uuOrmeDove.z);
float4 s1076 = gl_texture2DLod(_uuOrme, s1075, 0.0);
bool s1431 = ((s1076.x + s1076.z) > 0.00999999978);
if (s1431)
{
(s1431 = (abs((frac(((s1076.y - (s1064.y / 16.0)) + 0.5)) - 0.5)) < 0.00899999961));
}
if (s1431)
{
float s1077 = (0.0179999992 / _uuOrmeDove.z);
(s1072 = s1076.x);
(s1073 = s1076.z);
(s1074 = (vec2_ctor(gl_texture2DLod(_uuOrme, (s1075 + vec2_ctor(s1077, 0.0)), 0.0).x, gl_texture2DLod(_uuOrme, (s1075 + vec2_ctor(0.0, s1077)), 0.0).x) - s1076.x));
}
}
if ((s1072 > 0.0))
{
(s1060 *= (1.0 - (0.239999995 * s1072)));
(s1061 *= (1.0 - (0.300000012 * s1072)));
(s1063 = normalize(lerp(s1063, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s1065 + (vec3_ctor(s1074.x, 0.0, s1074.y) * 1.60000002))), 0.0)).xyz, 0.800000012)));
}
float s1078 = (_uuFresca.x * abs(_uuMateria.z));
float3 s1079 = s1064;
bool s1432 = (s1078 > 0.00400000019);
if (s1432)
{
(s1432 = (s1065.y > -0.349999994));
}
if (s1432)
{
float4 s107a = f_texture2D(_uuPolvere, ((s1079.xz * 0.829999983) + (s1079.y * float2(0.639999986, -0.610000014))));
float4 s107b = f_texture2D(_uuPolvere, ((s1079.xz * 4.69999981) + (s1079.y * float2(3.70000005, -3.5))));
float s107c = ((((s1065.y + ((0.300000012 * max(0.0, dot(s1065.xz, float2(-0.800000012, 0.600000024)))) * (1.0 - max(0.0, s1065.y)))) + ((s107a.y - 0.5) * 0.340000004)) + ((s107b.x - 0.5) * 0.300000012)) + ((s107b.z - 0.5) * 0.159999996));
float s107d = lerp(1.24000001, 0.439999998, sqrt(s1078));
float s107e = {0.0700000003};
if ((_uuSpoglie[0].w > 0.0))
{
float s107f = {0.0};
{ for(int s1080 = {0}; (s1080 < 6); (s1080++))
{
if ((_uuSpoglie[int_ctor(clamp(float_ctor_int(s1080), 0.0, 5.0))].w > 0.0))
{
(s107f = max(s107f, (((1.0 - smoothstep(0.600000024, 1.0, (((length((s1064.xz - _uuSpoglie[int_ctor(clamp(float_ctor_int(s1080), 0.0, 5.0))].xz)) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s1080), 0.0, 5.0))].w) + ((s107a.z - 0.5) * 0.5)) + ((s107b.y - 0.5) * 0.25)))) * smoothstep(0.100000001, 0.219999999, (s1064.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s1080), 0.0, 5.0))].y))) * (1.0 - smoothstep(2.0, 2.79999995, ((s1064.y - _uuSpoglie[int_ctor(clamp(float_ctor_int(s1080), 0.0, 5.0))].y) / _uuSpoglie[int_ctor(clamp(float_ctor_int(s1080), 0.0, 5.0))].w))))));
}
}
}
(s107d += (s107f * 0.850000024));
}
float s1081 = smoothstep((s107d - s107e), (s107d + s107e), s107c);
bool s1433 = (s1081 > 0.0);
if (s1433)
{
(s1433 = (_uuSuoloDove.w != 0.0));
}
if (s1433)
{
float2 s1082 = ((s1064.xz - _uuSuoloDove.xy) / abs(_uuSuoloDove.w));
if ((max(abs(s1082.x), abs(s1082.y)) < 0.49000001))
{
float4 s1083 = gl_texture2DLod(_uuSuolo, vec2_ctor(((s1082.x * 0.5) + 0.75), (s1082.y + 0.5)), 0.0);
(s1081 *= (1.0 - (s1083.w * smoothstep(0.349999994, 0.899999976, ((s1083.x + _uuSuoloDove.z) - s1064.y)))));
}
}
if ((s1072 > 0.0))
{
(s1081 *= (1.0 - (smoothstep(0.180000007, 0.620000005, (s1072 + ((s107b.y - 0.5) * 0.349999994))) * (0.980000019 - ((0.159999996 * s1078) * s107b.w)))));
}
if ((_uuMateria.z < 0.0))
{
(s105e = s1081);
return;
}
(s1060 = lerp(s1060, (float3(0.800000012, 0.829999983, 0.879999995) * (0.930000007 + (0.140000001 * s107b.y))), (s1081 * 0.970000029)));
(s105e = (-s1081));
(s1071 = s1081);
(s1061 = lerp(s1061, 0.930000007, s1081));
(s1062 *= (1.0 - s1081));
(s1063 = normalize(lerp(s1063, mul(transpose(_uviewMatrix), vec4_ctor(normalize((s1065 + vec3_ctor(((s107b.x - 0.5) + (s1074.x * 2.20000005)), 0.899999976, ((s107b.z - 0.5) + (s1074.y * 2.20000005))))), 0.0)).xyz, (s1081 * 0.550000012))));
}
bool s1434 = (s1073 > 0.00999999978);
if (s1434)
{
(s1434 = (_uuMateria.z >= 0.0));
}
if (s1434)
{
float4 s1084 = f_texture2D(_uuPolvere, (s1064.xz * 5.30000019));
float s1085 = (smoothstep(0.300000012, 0.600000024, (s1073 + ((s1084.y - 0.5) * 0.699999988))) * 0.899999976);
(s1060 = lerp((s1060 * (1.0 - (0.200000003 * s1073))), float3(0.779999971, 0.810000002, 0.860000014), s1085));
(s1061 = lerp(s1061, 0.899999976, s1085));
}
bool s1435 = (_uuMateria.y > 0.0);
if (s1435)
{
(s1435 = (_uuSuoloDove.w > 0.0));
}
if (s1435)
{
float2 s1086 = ((s1064.xz - _uuSuoloDove.xy) / _uuSuoloDove.w);
float s1087 = (1.0 - smoothstep(0.419999987, 0.49000001, max(abs(s1086.x), abs(s1086.y))));
if ((s1087 > 0.0))
{
float4 s1088 = gl_texture2DLod(_uuSuolo, vec2_ctor(((s1086.x * 0.5) + 0.25), (s1086.y + 0.5)), 0.0);
float s1089 = ((s1064.y - _uuSuoloDove.z) - s1088.x);
bool s1436 = (s1089 < 2.20000005);
if (s1436)
{
(s1436 = (s1089 > -3.0));
}
if (s1436)
{
float3 s108a = normalize(vec3_ctor(s1088.y, 1.0, s1088.z));
float s108b = smoothstep(0.699999988, 0.899999976, abs(s1065.y));
float2 s1437 = {0, 0};
if ((s108b > 0.5))
{
(s1437 = (s1064.xz * 0.600000024));
}
else
{
(s1437 = vec2_ctor((s1064.x + s1064.z), ((s1064.y * 1.70000005) + (s1064.x * 0.400000006))));
}
float2 s108c = s1437;
float4 s108d = f_texture2D(_uuPolvere, (s108c * 0.430000007));
float4 s108e = f_texture2D(_uuPolvere, (s108c * 2.70000005));
float s108f = max(0.0, dot(s1065.xz, float2(-0.800000012, 0.600000024)));
float s1090 = ((((0.0350000001 + ((0.150000006 * s108d.x) * s108d.x)) + ((0.200000003 * s108f) * s108d.z)) * (1.0 + (0.600000024 * (s108e.y - 0.5)))) * (1.0 - (0.720000029 * s108b)));
float s1091 = ((((1.0 - s1072) * s1087) * _uuMateria.y) * (1.0 - smoothstep((s1090 * lerp(0.300000012, 0.720000029, s108b)), (s1090 * lerp(1.25, 1.12, s108b)), (s1089 + ((s108e.x - 0.5) * lerp(0.100000001, 0.0599999987, s108b))))));
float s1092 = (((((s1087 * _uuMateria.y) * (1.0 - s108b)) * smoothstep(0.660000026, 0.800000012, (s108e.z + (0.119999997 * s108f)))) * (1.0 - smoothstep(s1090, (s1090 + 0.200000003), s1089))) * 0.600000024);
float s1093 = (((s1087 * _uuMateria.y) * (1.0 - smoothstep(s1090, ((s1090 + 0.300000012) + (0.300000012 * s108d.y)), s1089))) * 0.219999999);
(s1021 = (1.0 - (((s1087 * 0.419999987) * exp(((-max(s1089, 0.0)) / 0.319999993))) * (1.0 - (0.5 * max(0.0, s1065.y))))));
float s1094 = ((smoothstep(0.400000006, 0.550000012, min(s1060.x, min(s1060.y, s1060.z))) * smoothstep(0.660000026, 0.839999974, (s1060.x / max(s1060.z, 0.00999999978)))) * (1.0 - smoothstep(0.985000014, 1.0, (s1060.x / max(s1060.z, 0.00999999978)))));
(s1091 = (max(s1091, s1092) * (1.0 - s1094)));
(s1093 *= (1.0 - s1094));
(s1060 *= (1.0 - s1093));
(s1060 = lerp(s1060, lerp(float3(0.800000012, 0.810000002, 0.829999983), float3(0.800000012, 0.829999983, 0.879999995), s108b), s1091));
(s1061 = lerp(s1061, 0.920000017, s1091));
(s1062 *= (1.0 - s1091));
float s1095 = ((smoothstep(0.5, 0.660000026, min(s1060.x, min(s1060.y, s1060.z))) * smoothstep(0.119999997, 0.300000012, ((s1060.x / max(s1060.z, 0.00999999978)) - 0.620000005))) * smoothstep(-0.100000001, 0.400000006, s1065.y));
float s1096 = max((s1091 * (0.349999994 + (0.5 * (1.0 - smoothstep(0.0, 0.100000001, s1089))))), ((s1087 * _uuMateria.y) * max((s1095 * (1.0 - smoothstep(0.0299999993, 0.550000012, s1089))), ((s1094 * 0.949999988) * (1.0 - smoothstep(0.0, 0.419999987, s1089))))));
(s1063 = normalize(lerp(s1063, mul(transpose(_uviewMatrix), vec4_ctor(s108a, 0.0)).xyz, s1096)));
(s1060 = lerp(s1060, float3(0.762000024, 0.787999988, 0.833999991), max(0.0, (s1096 - s1091))));
(s1021 = lerp(s1021, lerp(0.800000012, 1.0, s108b), max(s1096, (s1071 * step(0.300000012, s1065.y)))));
}
}
}
}
float3 f_getAmbientLightIrradiance(const float3 s109b)
{
float3 s109c = s109b;
return s109c;
}
void f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(const _sDirectionalLight_0 s10a9, inout _sIncidentLight_0 s10aa)
{
(s10aa._ucolor = s10a9._ucolor);
(s10aa._udirection = s10a9._udirection);
(s10aa._uvisible = true);
}
float3 f_getHemisphereLightIrradiance__sHemisphereLight_0(const _sHemisphereLight_0 s10ae, const float3 s10af)
{
float s10b0 = dot(s10af, s10ae._udirection);
float s10b1 = ((0.5 * s10b0) + 0.5);
float3 s10b2 = lerp(s10ae._ugroundColor, s10ae._uskyColor, s10b1);
return s10b2;
}
float3 f_getHemisphereLightRadiance__sHemisphereLight_0(const _sHemisphereLight_0 s10b4, const float3 s10b5, const float s10b6)
{
float s10b7 = f_pow2(s10b6);
float s10b8 = ((2.0 * s10b7) / (1.0 + s10b7));
float s10b9 = dot(s10b5, s10b4._udirection);
float s10ba = (0.5 * length(vec2_ctor(ddx(s10b9), ddy(s10b9))));
float s10bb = (f_pow2(s10b8) * (1.0 - f_pow2(s10b9)));
float s10bc = sqrt((f_pow2((s10b9 + s10ba)) + s10bb));
float s10bd = sqrt((f_pow2((s10b9 - s10ba)) + s10bb));
float s10be = clamp(((s10b9 / max((s10bc + s10bd), 0.000199999995)) + 0.5), 0.0, 1.0);
return (lerp(s10b4._ugroundColor, s10b4._uskyColor, s10be) * 0.318309873);
}
float3 f_getIndirectLightRadiance(const float3 s10c0, const float3 s10c1, const float s10c2)
{
float3 s10c3 = (f_getAmbientLightIrradiance(_uambientLightColor) * 0.318309873);
float3 s10c4 = normalize(lerp(s10c0, s10c1, f_pow4(s10c2)));
(s10c3 += f_getHemisphereLightRadiance__sHemisphereLight_0(_uhemisphereLights[0], s10c4, s10c2));
return s10c3;
}
float f_V_GGX_SmithCorrelated(const float s10d4, const float s10d5, const float s10d6)
{
float s10d7 = f_pow2(s10d4);
float s10d8 = (s10d5 * sqrt((s10d7 + ((1.0 - s10d7) * f_pow2(s10d6)))));
float s10d9 = (s10d6 * sqrt((s10d7 + ((1.0 - s10d7) * f_pow2(s10d5)))));
return (0.5 / max((s10d8 + s10d9), 9.99999997e-07));
}
float f_D_GGX(const float s10db, const float s10dc)
{
float s10dd = f_pow2(s10db);
float s10de = ((f_pow2(s10dc) * (s10dd - 1.0)) + 1.0);
return ((0.318309873 * s10dd) / f_pow2(s10de));
}
float3 f_BRDF_GGX__sPhysicalMaterial_0(const float3 s10e0, const float3 s10e1, const float3 s10e2, const _sPhysicalMaterial_0 s10e3)
{
float3 s10e4 = s10e3._uspecularColorBlended;
float s10e5 = s10e3._uspecularF90;
float s10e6 = max(s10e3._uroughness, 0.0450000018);
float s10e7 = f_pow2(s10e6);
float3 s10e8 = normalize((s10e0 + s10e1));
float s10e9 = clamp(dot(s10e2, s10e0), 0.0, 1.0);
float s10ea = clamp(dot(s10e2, s10e1), 0.0, 1.0);
float s10eb = clamp(dot(s10e2, s10e8), 0.0, 1.0);
float s10ec = clamp(dot(s10e1, s10e8), 0.0, 1.0);
float3 s10ed = f_F_Schlick(s10e4, s10e5, s10ec);
float s10ee = f_V_GGX_SmithCorrelated(s10e7, s10e9, s10ea);
float s10ef = f_D_GGX(s10e7, s10eb);
return (s10ed * (s10ee * s10ef));
}
void f_computeMultiscattering(const float2 s1127, const float3 s1128, const float s1129, inout float3 s112a, inout float3 s112b)
{
float3 s112c = s1128;
float3 s112d = ((s112c * s1127.x) + (s1129 * s1127.y));
float s112e = (s1127.x + s1127.y);
float s112f = (1.0 - s112e);
float3 s1130 = (s112c + ((1.0 - s112c) * 0.0476190001));
float3 s1131 = ((s112d * s1130) / (1.0 - (s112f * s1130)));
(s112a += s112d);
(s112b += (s1131 * s112f));
}
void f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(const _sIncidentLight_0 s1133, const float3 s1134, const float3 s1135, const float3 s1136, const float3 s1137, const _sPhysicalMaterial_0 s1138, inout _sReflectedLight_0 s1139)
{
float s113a = clamp(dot(s1135, s1133._udirection), 0.0, 1.0);
float3 s113b = (s113a * s1133._ucolor);
float3 s113c = f_BRDF_GGX__sPhysicalMaterial_0(s1133._udirection, s1136, s1135, s1138);
(s1139._udirectSpecular += ((s113b * s113c) * s1138._umultiScatteringCompensation));
float3 s113d = normalize((s1133._udirection + s1136));
float s113e = clamp(dot(s1136, s113d), 0.0, 1.0);
float3 s113f = f_F_Schlick(s1138._uspecularColor, s1138._uspecularF90, s113e);
float3 s1140 = f_BRDF_Lambert(s1138._udiffuseContribution);
(s1139._udirectDiffuse += ((s113b * s1140) * (1.0 - s113f)));
}
void f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s1142, const float3 s1143, const float3 s1144, const float3 s1145, const float3 s1146, const _sPhysicalMaterial_0 s1147, inout _sReflectedLight_0 s1148)
{
float3 s1149 = {0.0, 0.0, 0.0};
float3 s114a = {0.0, 0.0, 0.0};
f_computeMultiscattering(s1147._udfg, s1147._uspecularColor, s1147._uspecularF90, s1149, s114a);
float3 s114b = ((s1142 * f_BRDF_Lambert(s1147._udiffuseContribution)) * ((1.0 - s1149) - s114a));
(s1148._uindirectDiffuse += s114b);
}
void f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(const float3 s114d, const float3 s114e, const float3 s114f, const float3 s1150, const float3 s1151, const float3 s1152, const _sPhysicalMaterial_0 s1153, inout _sReflectedLight_0 s1154)
{
float3 s1155 = {0.0, 0.0, 0.0};
float3 s1156 = {0.0, 0.0, 0.0};
float3 s1157 = {0.0, 0.0, 0.0};
float3 s1158 = {0.0, 0.0, 0.0};
f_computeMultiscattering(s1153._udfg, s1153._uspecularColor, s1153._uspecularF90, s1155, s1156);
f_computeMultiscattering(s1153._udfg, s1153._udiffuseColor, s1153._uspecularF90, s1157, s1158);
float3 s1159 = lerp(s1155, s1157, s1153._umetalness);
float3 s115a = lerp(s1156, s1158, s1153._umetalness);
float3 s115b = (s114d * (s1159 + s115a));
(s1154._uindirectSpecular += s115b);
}
float f_getShadow_float4(const uint s1174, in float2 s1175, in float s1176, in float s1177, in float s1178, in float4 s1179)
{
float s117a = {1.0};
(s1179.xyz /= s1179.w);
(s1179.z += s1177);
bool s143a = (s1179.x >= 0.0);
if (s143a)
{
(s143a = (s1179.x <= 1.0));
}
bool s1439 = s143a;
if (s1439)
{
(s1439 = (s1179.y >= 0.0));
}
bool s1438 = s1439;
if (s1438)
{
(s1438 = (s1179.y <= 1.0));
}
bool s117b = s1438;
bool s143b = s117b;
if (s143b)
{
(s143b = (s1179.z <= 1.0));
}
bool s117c = s143b;
if (s117c)
{
float2 s117d = s1175;
float2 s117e = (s1179.xy * s117d);
float2 s117f = floor((s117e + 0.5));
float2 s1180 = ((s117e + 0.5) - s117f);
(s117f = ((s117f - 0.5) / s117d));
float2 s1181 = (3.0 - (2.0 * s1180));
float2 s1182 = (1.0 + (2.0 * s1180));
float2 s1183 = (((((2.0 - s1180) / s1181) - 1.0) / s117d) * s1178);
float2 s1184 = ((((s1180 / s1182) + 1.0) / s117d) * s1178);
(s117a = ((((((s1181.x * s1181.y) * gl_texture2D_comparisonLod(s1174, vec3_ctor((s117f + s1183), s1179.z), 0.0)) + ((s1182.x * s1181.y) * gl_texture2D_comparisonLod(s1174, vec3_ctor((s117f + vec2_ctor(s1184.x, s1183.y)), s1179.z), 0.0))) + ((s1181.x * s1182.y) * gl_texture2D_comparisonLod(s1174, vec3_ctor((s117f + vec2_ctor(s1183.x, s1184.y)), s1179.z), 0.0))) + ((s1182.x * s1182.y) * gl_texture2D_comparisonLod(s1174, vec3_ctor((s117f + s1184), s1179.z), 0.0))) / 16.0));
}
return lerp(1.0, s117a, s1176);
}
float3x3 f_getTangentFrame(in float3 s1186, in float3 s1187, in float2 s1188)
{
float3 s1189 = ddx(s1186);
float3 s118a = ddy(s1186);
float2 s118b = ddx(s1188);
float2 s118c = ddy(s1188);
float3 s118d = s1187;
float3 s118e = cross(s118a, s118d);
float3 s118f = cross(s118d, s1189);
float3 s1190 = ((s118e * s118b.x) + (s118f * s118c.x));
float3 s1191 = ((s118e * s118b.y) + (s118f * s118c.y));
float s1192 = max(dot(s1190, s1190), dot(s1191, s1191));
float s143c = {0};
if ((s1192 == 0.0))
{
(s143c = 0.0);
}
else
{
(s143c = rsqrt(s1192));
}
float s1193 = s143c;
return mat3_ctor((s1190 * s1193), (s1191 * s1193), s118d);
}
@@ PIXEL OUTPUT @@

PS_OUTPUT main(@@ PIXEL MAIN PARAMETERS @@){
@@ MAIN PROLOGUE @@
float4 s1196 = vec4_ctor(_udiffuse, _uopacity);
_sReflectedLight_0 s1197 = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0};
float3 s1198 = _uemissive;
{
float s1199 = frac((52.9829178 * frac(dot(gl_FragCoord.xy, float2(0.0671105608, 0.00583714992)))));
bool s143d = {0};
if ((_uvDis >= 0.0))
{
(s143d = (s1199 > _uvDis));
}
else
{
(s143d = (s1199 < (-_uvDis)));
}
if (s143d)
{
discard;
}
if ((s1199 > smoothstep(0.419999987, 0.74000001, _uvVia)))
{
discard;
}
}
int s119a = int_ctor((_uvChi.z + 0.5));
int s119b = int_ctor((_uvChi.w + 0.5));
f_copreVia_int_int(s119a, s119b);
bool s119c = (s119b == 18);
if (s119c)
{
(s119b = 5);
}
float3 s119d = {0.5, 0.5, 0.5};
(sc9b = 0.0);
(sc9a = 0.75);
(sc9c = 1.0);
(sc9d = 0.0);
(sc9f = 0.0);
(sc9e = float3(0.5, 0.5, 1.0));
float s119e = length(_uvViewPosition);
float s119f = (1.0 - smoothstep(5.0, 11.0, s119e));
float2 s11a0 = (_uvUvp * 1280.0);
if ((s119a < 12))
{
(sc9e = gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, float_ctor_int(s119a))).xyz);
}
float s143e = {0};
if ((s119a == 11))
{
(s143e = 1.0);
}
else
{
(s143e = sc9e.z);
}
(sc9c = s143e);
if ((s119a < 8))
{
float s11a1 = max(smoothstep(0.340000004, 0.159999996, sc9c), smoothstep(0.720000029, 0.920000017, length(((sc9e.xy * 2.0) - 1.0))));
(sc9c = lerp(sc9c, 0.720000029, s11a1));
(sc9e.xy = lerp(sc9e.xy, float2(0.5, 0.5), s11a1));
bool s143f = (_uvChi.x > 44.5);
if (s143f)
{
(s143f = (_uvChi.x < 49.5));
}
if (s143f)
{
(sc9c = 0.920000017);
(sc9e = float3(0.5, 0.5, 1.0));
}
else
{
if ((s119a == 1))
{
(sc9c = max(sc9c, 0.75));
(sc9e.xy = lerp(sc9e.xy, float2(0.5, 0.5), 0.449999988));
}
else
{
bool s1440 = (s119b != 2);
if (s1440)
{
(s1440 = (_uvCav > -5.0));
}
if (s1440)
{
(sc9c = lerp(sc9c, 1.0, 0.5));
(sc9e.xy = lerp(sc9e.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
if ((s119b == 15))
{
(sc9c = lerp(sc9c, 1.0, 0.850000024));
(sc9e.xy = lerp(sc9e.xy, float2(0.5, 0.5), 0.920000017));
}
}
}
}
}
bool s1442 = (s119a == 3);
if (s1442)
{
(s1442 = (f_grezza(54.0).w > 0.5));
}
bool s1441 = s1442;
if (s1441)
{
(s1441 = (_uvRest.y > 0.600000024));
}
bool s11a2 = s1441;
if (s11a2)
{
(sc9e = float3(0.5, 0.5, 1.0));
(sc9c = 1.0);
}
(sc99 = 0.0);
bool s1443 = (_uvChi.x > 44.5);
if (s1443)
{
(s1443 = (_uvChi.x < 46.5));
}
bool s11a3 = s1443;
bool s1444 = (_uvCav > -5.0);
if (s1444)
{
(s1444 = (!s11a3));
}
bool s11a4 = s1444;
bool s144a = ((!gl_FrontFacing) && s11a4);
if (s144a)
{
(s144a = (_uvCav < 1.04999995));
}
bool s1449 = s144a;
if (s1449)
{
(s1449 = (s119a < 3));
}
bool s1448 = s1449;
if (s1448)
{
(s1448 = (abs(_uvRest.x) > 0.129999995));
}
bool s1447 = s1448;
if (s1447)
{
(s1447 = (abs(_uvRest.x) < 0.519999981));
}
bool s1446 = s1447;
if (s1446)
{
(s1446 = (_uvRest.y < 1.45000005));
}
bool s1445 = s1446;
if (s1445)
{
(s1445 = (_uvRest.y > 0.970000029));
}
if (s1445)
{
discard;
}
FLATTEN if ((s119a == 13))
{
float s11a5 = floor((_uvUvp.x * 8.0));
float s11a6 = clamp(((frac((_uvUvp.x * 8.0)) - 0.0199999996) / 0.959999979), 0.0, 1.0);
float s11a7 = (_uvUvp.y * 2000.0);
float s11a8 = abs((s11a6 - 0.5));
float4 s11a9 = f_tinta(0.0);
float4 s11aa = f_tinta(1.0);
float4 s11ab = f_tinta(2.0);
float3 s11ac = f_davantiPista_int(_uvRest.y, (int_ctor(((f_grezza(59.0).w * 255.0) + 0.5)) - 1), s11a9.xyz, s11aa.xyz, f_tinta(3.0).xyz);
float s11ad = max((fwidth(s11a7) * exp2(_uuScarto)), 0.00100000005);
(sc99 = 1.0);
if ((_uvChi.x == 25.0))
{
float4 s11ae = f_grezza(29.0);
int s11af = (int_ctor(((s11ae.w * 255.0) + 0.5)) - 1);
float s11b0 = {0};
if ((s11af < 7))
{
(s11a9.xyz = f_taglioCalzone_int(s11a9.xyz, f_lin_float4(s11ae), s11af, 0.000600000028, s11b0));
}
}
if ((s11a5 < 0.5))
{
float s11b1 = smoothstep(0.135000005, 0.125, s11a8);
float s11b2 = (smoothstep(0.170000002, 0.155000001, s11a8) * (1.0 - s11b1));
float s11b3 = ((smoothstep(0.0299999993, 0.0199999996, abs((s11a8 - 0.330000013))) * step(0.379999995, frac((s11a7 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s11ad)));
float s11b4 = frac(((s11a7 / 2.5999999) + (step(0.5, s11a6) * 0.5)));
float s11b5 = (smoothstep(0.119999997, 0.239999995, s11b4) * smoothstep(0.879999995, 0.75999999, s11b4));
float s11b6 = (1.0 - smoothstep(0.699999988, 1.60000002, s11ad));
(s119d = (s11ac * 0.959999979));
(s119d = lerp(s119d, (s11ab.xyz * 0.550000012), s11b2));
(s119d = lerp(s119d, lerp((s11ab.xyz * 0.620000005), (s11ab.xyz * lerp(0.280000001, 1.14999998, s11b5)), s11b6), s11b1));
(s119d *= (1.0 + (0.5 * s11b3)));
(sc9c = (1.0 - (0.550000012 * s11b2)));
(sc9f = (((((s11b1 * s11b5) * s11b6) * 0.000600000028) - (s11b3 * 0.000199999995)) * s119f));
(sc9a = lerp(0.819999993, 0.419999987, s11b1));
(sc99 = (1.0 - s11b1));
}
else
{
if ((s11a5 < 1.5))
{
(s119d = lerp(s11ab.xyz, float3(0.159999996, 0.159999996, 0.159999996), 0.550000012));
(sc9a = 0.360000014);
(sc9b = 0.550000012);
(sc99 = 0.0);
}
else
{
if ((s11a5 >= 3.0))
{
(s119d = f_tessutoCucito(_uvUvp, s11a9.xyz, s11aa.xyz, s11ab.xyz, sc9f, sc9a));
(sc9f *= s119f);
}
else
{
if ((s11a7 >= 200.0))
{
float s144b = {0};
if ((_uvChi.x > 24.5))
{
(s144b = 1.0);
}
else
{
(s144b = 0.0);
}
(s119d = f_rifinituraTuta(s11a6, s11a7, s11a9.xyz, s11aa.xyz, s11ab.xyz, s11ac, s144b, sc9f, sc9a, sc9b, sc99));
(sc9f *= s119f);
}
else
{
(s119d = (s11ac * 0.800000012));
float s11b7 = ((smoothstep(0.0179999992, 0.00999999978, abs((s11a8 - 0.400000006))) * step(0.379999995, frac((s11a7 / 3.4000001)))) * (1.0 - smoothstep(1.0, 2.4000001, s11ad)));
(s119d *= (1.0 + (0.699999988 * s11b7)));
(sc9f = (((-s11b7) * 0.000199999995) * s119f));
(sc9a = 0.800000012);
}
}
}
}
}
else
{
FLATTEN if ((s119b == 8))
{
float4 s11b8 = f_grezza(55.0);
float4 s11b9 = f_grezza(56.0);
float3 s11ba = gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, floor(((s11b8.x * 4.0) + 0.5)))).xyz;
bool s144c = (_uvUvp.x > 0.200000003);
if (s144c)
{
(s144c = (_uvUvp.y > 0.870000005));
}
bool s11bc = s144c;
bool s144e = (!s11bc);
if (s144e)
{
(s144e = (_uvUvp.y > 0.61500001));
}
bool s144d = s144e;
if (s144d)
{
(s144d = (_uvRest.y > 1.54999995));
}
bool s11bd = s144d;
float4 s11be = f_tinta(0.0);
if (s11bc)
{
(s119d = f_irideGente(s11ba, f_lin_float4(f_grezza(57.0)), _uvUvp, s119e, _uvCav));
(sc9a = 0.159999996);
(sc9e.xy = float2(0.5, 0.5));
}
else
{
if (s11bd)
{
float s11bf = (smoothstep(0.419999987, 0.600000024, (s11ba.y / max(0.00999999978, s11ba.x))) * smoothstep(0.0350000001, 0.119999997, s11ba.x));
(s119d = lerp((s11ba * float3(1.35000002, 0.850000024, 0.819999993)), (float3(0.75999999, 0.689999998, 0.579999983) * lerp(0.5, 1.0, smoothstep(0.0500000007, 0.319999993, s11ba.x))), s11bf));
(sc9a = lerp(0.850000024, 0.25999999, s11bf));
(sc9c = lerp(0.300000012, 1.0, s11bf));
(sca0 = s11bf);
}
else
{
(s11ba = lerp(float3(0.5, 0.223000005, 0.134000003), s11ba, smoothstep(0.00400000019, 0.075000003, ((_uvRest.y - 1.47899997) - (max(0.0, (0.064000003 - _uvRest.z)) * 0.340000004)))));
float2 s11c0 = vec2_ctor(abs(_uvRest.x), _uvRest.y);
float s1509 = ((s11c0.x - 0.0480000004) / 0.0240000002);
float s150a = ((s11c0.y - 1.64600003) / 0.0219999999);
float s150b = (s11c0.x / 0.0179999992);
float s150c = ((s11c0.y - 1.648) / 0.0170000009);
float s11c1 = ((exp(((-(s1509 * s1509)) - (s150a * s150a))) + ((0.899999976 * exp(((-(s150b * s150b)) - (s150c * s150c)))) * step(0.100000001, _uvRest.z))) + ((0.800000012 * smoothstep(0.0659999996, 0.0759999976, s11c0.x)) * step(abs((s11c0.y - 1.66499996)), 0.0399999991)));
(s119d = ((s11ba * s11be.xyz) * float3(1.85000002, 2.9000001, 3.5999999)));
(s119d = lerp(s119d, (s119d * float3(1.17999995, 0.600000024, 0.550000012)), ((clamp(s11c1, 0.0, 1.0) * s11b9.y) * 0.550000012)));
{
float s11c2 = smoothstep(0.0500000007, 0.100000001, _uvRest.z);
float s11c3 = (smoothstep(1.70000005, 1.73500001, s11c0.y) * s11c2);
float s11c4 = (smoothstep(1.625, 1.60000002, s11c0.y) * s11c2);
float s150d = ((s11c0.x - 0.0340000018) / 0.0160000008);
float s150e = ((s11c0.y - 1.67200005) / 0.00800000038);
float s11c5 = (exp(((-(s150d * s150d)) - (s150e * s150e))) * s11c2);
float s11c6 = (f_onde(((_uvRest.xy * 95.0) + (_uvRest.z * 60.0))) - 0.5);
(s119d *= (((lerp(float3(1.0, 1.0, 1.0), float3(1.0, 1.02999997, 0.930000007), s11c3) * lerp(float3(1.0, 1.0, 1.0), float3(0.930000007, 0.970000029, 1.0), s11c4)) * lerp(float3(1.0, 1.0, 1.0), float3(0.860000014, 0.829999983, 0.899999976), s11c5)) * (1.0 + (s11c6 * float3(0.0500000007, 0.109999999, 0.109999999)))));
}
float3 s11c7 = f_tinta(5.0).xyz;
float3 s11c8 = f_tinta(10.0).xyz;
float s11c9 = {0.0};
float s11ca = {0.0};
float s11cb = ((f_onde((_uvUvp * 900.0)) * 0.5) + (f_onde(((_uvUvp * 430.0) + 7.0)) * 0.5));
{
float4 s11cc = f_grezza(58.0);
float3 s11cd = f_testaModello_float4(_uvRest, s11cc);
float s11ce = abs(degrees(atan_emu(s11cd.x, (s11cd.z - 0.00800000038))));
float s11cf = f_attaccatura(s11ce, s11b9.z);
float s11d0 = ((f_onde(vec2_ctor((s11ce * 1.89999998), (s11cd.y * 70.0))) * 0.00999999978) + (f_onde(vec2_ctor((s11ce * 5.0), (s11cd.y * 160.0))) * 0.00600000005));
float s11d1 = (((s11cd.y - s11cf) + s11d0) - 0.00800000038);
float s11d2 = ((smoothstep(-0.00400000019, 0.00999999978, s11d1) * s11b9.x) * (1.0 - (s11cc.w * max((0.150000006 + (0.850000024 * smoothstep(1.71200001, 1.74199998, (s11cd.y - (s11d0 * 2.0))))), smoothstep(68.0, 58.0, s11ce)))));
float s11d3 = f_caso(floor((_uvUvp * 1500.0)));
(s11d2 *= lerp(lerp(0.349999994, 1.0, s11d3), 1.0, smoothstep(0.449999988, 0.899999976, s11b9.x)));
(s119d = lerp(s119d, (lerp(s11c7, s119d, (0.300000012 * s11cc.w)) * lerp((0.579999983 + (0.360000014 * s11cb)), 0.800000012, s11cc.w)), clamp(s11d2, 0.0, 0.970000029)));
(s11c9 = s11d2);
(sc9c *= (1.0 - (0.200000003 * s11d2)));
}
float3 s11d4 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 8.0), 4.0).xyz;
float s11d5 = lerp(0.5, ((f_onde((_uvUvp * 2600.0)) * 0.550000012) + (f_onde(((_uvUvp * 1500.0) + 7.0)) * 0.449999988)), (1.0 - smoothstep(0.200000003, 0.699999988, ((fwidth(_uvUvp.x) * exp2(_uuScarto)) * 2600.0))));
float s11d6 = clamp(((max((s11d4.y * s11b8.y), (s11d4.z * s11b8.z)) * 2.0999999) * (0.819999993 + (0.239999995 * s11d5))), 0.0, 0.920000017);
(s119d = lerp(s119d, lerp((s11c8 * (0.699999988 + (0.400000006 * s11d5))), (s119d * 0.5), 0.180000007), s11d6));
bool s144f = (f_grezza(58.0).x > 0.100000001);
if (s144f)
{
(s144f = (_uvRest.z > 0.0500000007));
}
if (s144f)
{
float4 s11d7 = f_grezza(58.0);
float3 s11d8 = f_testaModello_float4(_uvRest, s11d7);
float s11d9 = s11d8.y;
float s11da = abs(s11d8.x);
float s11db = ((1.69550002 + (0.00879999995 * sin((clamp(((s11da - 0.0120000001) / 0.0430000015), 0.0, 1.0) * 2.3499999)))) - (0.00219999999 * smoothstep(0.0399999991, 0.0599999987, s11da)));
float s11dc = (0.00249999994 * (1.0 - (0.620000005 * smoothstep(0.0280000009, 0.0579999983, s11da))));
float s11dd = (((smoothstep(s11dc, (s11dc * 0.25), abs((s11d9 - s11db))) * smoothstep(0.0115, 0.0199999996, s11da)) * smoothstep(0.0595000014, 0.0500000007, s11da)) * (0.620000005 + (0.379999995 * f_onde(vec2_ctor(((s11da * 1500.0) - (_uvRest.y * 700.0)), (_uvRest.y * 260.0))))));
(s119d = lerp(s119d, ((f_tinta(9.0).xyz * 0.899999976) + 0.0120000001), (s11dd * 0.720000029)));
}
{
float s11de = ((f_grezza(58.0).x * (1.0 - step(0.899999976, f_grezza(58.0).y))) * step(0.100000001, _uvRest.z));
if ((s11de > 0.5))
{
float2 s11df = abs(((_uvUvp * 1024.0) - float2(512.0, 413.0)));
bool s11e0 = ((_uvUvp.y * 1024.0) > 413.0);
float s1450 = {0};
if (s11e0)
{
(s1450 = 18.5);
}
else
{
(s1450 = 16.5);
}
float s11e1 = (s1450 * sqrt(max(0.0, (1.0 - pow((s11df.x / 50.0), 2.20000005)))));
float s11e2 = (smoothstep(1.20000005, -1.20000005, (s11df.y - s11e1)) * step(s11df.x, 50.0));
float s11e3 = f_caso(vec2_ctor(((floor(_uvChi.y) * 1.70000005) + 3.0), 8.0));
float s11e4 = (s11e2 * lerp(0.25, 0.800000012, f_caso(vec2_ctor((s11e3 * 91.0), 2.0))));
float3 s1451 = {0, 0, 0};
if ((s11e3 < 0.400000006))
{
(s1451 = float3(1.01999998, 0.600000024, 0.660000026));
}
else
{
float3 s1452 = {0, 0, 0};
if ((s11e3 < 0.699999988))
{
(s1452 = float3(0.920000017, 0.379999995, 0.419999987));
}
else
{
(s1452 = float3(0.980000019, 0.660000026, 0.600000024));
}
(s1451 = s1452);
}
float3 s11e5 = s1451;
(s119d *= lerp(float3(1.0, 1.0, 1.0), s11e5, s11e4));
(s11ca = s11e2);
}
}
(sc9a = lerp(0.5, 0.720000029, s11d6));
(sc9a = lerp(sc9a, 0.300000012, s11ca));
(sc9a = lerp(sc9a, 0.860000014, clamp(s11c9, 0.0, 1.0)));
float s150f = (s11c0.x / 0.0299999993);
(sc9a -= ((0.100000001 * exp((-(s150f * s150f)))) * step(1.62, s11c0.y)));
float2 s11e6 = (gl_texture2DArray(_urilievo, vec3_ctor(_uvUvp, 11.0)).xy - 0.5);
(sc9e.xy += ((s11e6 * s11b8.w) * 1.5));
(sc9f = (((s11cb * 0.000119999997) + ((s11d6 * s11cb) * 0.000600000028)) * s119f));
(s119d = lerp(s119d, (s119d * float3(0.899999976, 0.819999993, 0.800000012)), (s11b8.w * 0.300000012)));
{
float2 s11e7 = (_uvUvp * 1450.0);
float s11e8 = (1.0 - smoothstep(0.349999994, 1.0, max((fwidth(s11e7.x) * exp2(_uuScarto)), (fwidth(s11e7.y) * exp2(_uuScarto)))));
if ((s11e8 > 0.00999999978))
{
float2 s11e9 = floor(s11e7);
float2 s11ea = ((frac(s11e7) - 0.5) - ((vec2_ctor(f_caso(s11e9), f_caso((s11e9 + 5.0))) - 0.5) * 0.600000024));
float s1510 = ((s11c0.x - 0.0199999996) / 0.0299999993);
float s1511 = ((s11c0.y - 1.65499997) / 0.0350000001);
float s11eb = ((smoothstep(0.340000004, 0.0500000007, length(s11ea)) * (0.349999994 + (0.649999976 * f_caso((s11e9 + 11.0))))) * lerp(0.550000012, 1.25, exp(((-(s1510 * s1510)) - (s1511 * s1511)))));
float s11ec = f_onde((_uvUvp * 210.0));
(sc9f -= (((s11eb * 5.99999985e-05) * s11e8) * (1.0 - s11d6)));
(s119d *= (1.0 - ((s11eb * 0.129999995) * s11e8)));
(sc9a += ((0.0799999982 * s11eb) * s11e8));
(s119d *= lerp(float3(1.0, 1.0, 1.0), float3(1.02999997, 0.959999979, 0.939999998), (((s11ec - 0.5) * 1.20000005) * s11e8)));
}
}
if ((s119e < 4.30000019))
{
f_arcoGente(_uvUvp, _uvCav, s11b8.w, s119e, sc9f, sc9a, sc9c);
}
}
}
}
else
{
bool s1453 = (s119b == 7);
if ((!s1453))
{
(s1453 = (s119b == 9));
}
FLATTEN if (s1453)
{
float3 s11ed = f_tinta(0.0).xyz;
if ((s119b == 9))
{
(s119d = (gl_texture2DArray(_upelli, vec3_ctor(_uvUvp, 3.0)).xyz * float3(0.920000017, 0.88499999, 0.800000012)));
(s119d = ((lerp(s119d, float3(0.5, 0.223000005, 0.134000003), smoothstep(0.0520000011, 0.0120000001, length((_uvRest - vec3_ctor((sign(_uvRest.x) * 0.588), 1.046, 0.0810000002))))) * s11ed) * float3(1.85000002, 2.9000001, 3.5999999)));
(sc9a = 0.550000012);
}
else
{
(sc9e = float3(0.5, 0.5, 1.0));
(sc9c = 1.0);
(s119d = ((float3(0.5, 0.223000005, 0.134000003) * s11ed) * float3(1.85000002, 2.9000001, 3.5999999)));
f_pelleNuda(s119d, s119e);
}
}
else
{
FLATTEN if ((s119a == 12))
{
float4 s11ee = f_tinta(0.0);
float4 s11ef = f_tinta(1.0);
float4 s11f0 = f_tinta(2.0);
float s11f1 = (((_uvUvp.x * 1000.0) * 0.319999993) - 80.0);
float s11f2 = ((_uvUvp.y * 2.0) - 1.0);
float s11f3 = max((fwidth(s11f1) * exp2(_uuScarto)), 0.00999999978);
float s11f4 = max((fwidth(s11f2) * exp2(_uuScarto)), 0.00100000005);
float s11f5 = (1.0 - smoothstep(0.600000024, 2.20000005, s11f3));
(sc9e = float3(0.5, 0.5, 1.0));
(sc9c = 1.0);
float s11f6 = f_onde(((_uvRest.xy * 90.0) + (_uvRest.z * 70.0)));
float s11f7 = f_onde((vec2_ctor((_uvRest.x + _uvRest.z), (_uvRest.y - (_uvRest.z * 0.600000024))) * 700.0));
float s11f8 = (smoothstep((0.0199999996 + s11f4), (0.0199999996 - s11f4), s11f2) * smoothstep(9.0, 11.0, s11f1));
float s11f9 = (smoothstep((-9.0 - s11f3), (-9.0 + s11f3), s11f1) * smoothstep((9.0 + s11f3), (9.0 - s11f3), s11f1));
(s119d = (s11ee.xyz * (0.860000014 + (0.219999999 * s11f6))));
(sc9a = 0.720000029);
(sc9f = (((s11f7 - 0.5) * 0.000199999995) * s11f5));
float s11fa = (step(0.5, frac((s11f1 * 0.550000012))) * (1.0 - s11f8));
(s119d *= (1.0 - ((0.0700000003 * s11fa) * s11f5)));
float s11fb = smoothstep(0.0500000007, 0.349999994, s11f2);
float s11fc = ((s11fb * smoothstep(76.0, 80.0, s11f1)) * smoothstep(102.0, 98.0, s11f1));
float s11fd = (abs((frac(((s11f1 - 104.0) / 11.5)) - 0.5)) * 11.5);
float s11fe = ((s11fb * smoothstep(104.0, 106.0, s11f1)) * smoothstep(1.60000002, 0.200000003, s11fd));
(sc9f -= ((s11fe * 0.0013) * s11f5));
(s119d *= (1.0 - ((0.400000006 * s11fe) * s11f5)));
(sc9c *= (1.0 - ((0.300000012 * s11fe) * s11f5)));
float s11ff = min(min(abs((s11f1 - 78.0)), abs((s11f1 - 100.0))), abs((s11f1 - 40.0)));
float s1200 = (s11fb * smoothstep(1.5, 0.200000003, s11ff));
(sc9f += (((s11fc * 0.00120000006) * s11f5) - ((s1200 * 0.00100000005) * s11f5)));
(s119d = lerp(s119d, (s11ef.xyz * (0.899999976 + (0.200000003 * s11f6))), (s11fc * 0.850000024)));
(s119d *= (1.0 - ((0.349999994 * s1200) * s11f5)));
(s119d = lerp(s119d, (s11ef.xyz * ((0.620000005 + (0.300000012 * s11f6)) + (0.180000007 * s11f7))), s11f8));
(sc9a = lerp(sc9a, 0.550000012, s11f8));
(sc9f += ((s11f8 * (((s11f7 - 0.5) * 0.00039999999) + ((0.00039999999 * sin(((s11f1 * 0.550000012) + (3.0 * s11f6)))) * smoothstep(12.0, 40.0, s11f1)))) * s11f5));
float s1201 = (smoothstep(0.100000001, 0.0199999996, abs((s11f2 - 0.0199999996))) * smoothstep(12.0, 16.0, s11f1));
(sc9f -= ((s1201 * 0.000899999985) * s11f5));
(s119d *= (1.0 - ((0.400000006 * s1201) * s11f5)));
float s1202 = ((smoothstep(0.0500000007, 0.0, abs((abs((s11f2 - 0.0199999996)) - 0.159999996))) * step(0.360000014, frac((s11f1 / 3.4000001)))) * smoothstep(12.0, 16.0, s11f1));
(s119d = lerp(s119d, ((s119d * 1.60000002) + 0.0500000007), ((s1202 * 0.5) * s11f5)));
(s119d = lerp(s119d, (s11f0.xyz * (0.850000024 + (0.200000003 * s11f7))), s11f9));
(sc9f += ((s11f9 * 0.00139999995) * s11f5));
if ((s11f1 < -9.0))
{
float s1203 = sin((s11f1 * 1.70000005));
(sc9f += ((s1203 * 0.000500000024) * s11f5));
(s119d *= (0.860000014 + ((0.100000001 * s1203) * s11f5)));
}
float3 s1204 = (_uvRest * 1000.0);
float s1205 = ((f_onde(vec2_ctor(((s1204.x * 0.109999999) + (s1204.z * 0.0500000007)), ((s1204.y * 0.109999999) - (s1204.z * 0.0799999982)))) * 0.600000024) + (f_onde(vec2_ctor(((s1204.x * 0.370000005) + (s1204.z * 0.209999993)), ((s1204.y * 0.349999994) - (s1204.z * 0.239999995)))) * 0.400000006));
float s1206 = (smoothstep(0.600000024, 0.74000001, s1205) * s11fb);
(s119d = lerp(s119d, float3(0.800000012, 0.850000024, 0.910000026), ((s1206 * smoothstep(60.0, 110.0, s11f1)) * 0.419999987)));
(sc9a = lerp(sc9a, 0.860000014, (s1206 * 0.600000024)));
}
else
{
FLATTEN if ((s119b == 10))
{
float4 s1207 = f_tinta(0.0);
(s119d = s1207.xyz);
(sc9a = s1207.w);
float s1208 = (_uvChi.x - 30.0);
float s1209 = _uvRest.y;
float s120a = ((_uvUvp.y - 0.5) * 40.0);
float s120b = ((fwidth((_uvUvp.x * 1000.0)) * exp2(_uuScarto)) + (fwidth((_uvRest.y * 1000.0)) * exp2(_uuScarto)));
float s120c = (1.0 - smoothstep(0.5, 1.60000002, s120b));
bool s120d = (f_tinta((-s1208)).w > 0.5);
(sc9e = float3(0.5, 0.5, 1.0));
(sc9c = clamp((0.620000005 + (s1209 * 3.20000005)), 0.5, 1.0));
float s120e = f_onde(((_uvRest.xy * 60.0) + (_uvRest.z * 40.0)));
float s120f = f_onde((vec2_ctor((_uvRest.x + (_uvRest.z * 0.699999988)), (_uvRest.y - (_uvRest.z * 0.400000006))) * 420.0));
float s1210 = ((f_onde(vec2_ctor((_uvUvp.x * 26.0), ((s1209 * 34.0) + 3.0))) * 0.649999976) + (f_onde(vec2_ctor((_uvUvp.x * 71.0), (s1209 * 83.0))) * 0.349999994));
float2 s1211 = vec2_ctor((abs(_uvRest.x) - 0.116999999), (_uvRest.z + 0.0144999996));
float s1212 = ((s1211.x * 0.246999994) + (s1211.y * 0.968999982));
float s1213 = ((s1211.x * 0.968999982) - (s1211.y * 0.246999994));
float s1214 = (max((fwidth(s1212) * exp2(_uuScarto)), (fwidth(s1209) * exp2(_uuScarto))) * 1000.0);
float s1215 = (1.0 - smoothstep(0.5, 1.60000002, s1214));
if ((s1208 > 3.5))
{
(sc9b = 0.899999976);
(sc9a = (0.300000012 + (0.180000007 * s120e)));
}
else
{
if ((s1208 > 2.5))
{
(sc9a = 0.819999993);
(s119d *= (0.800000012 + (0.400000006 * s120e)));
(s119d += ((0.0299999993 * smoothstep(0.550000012, 0.899999976, s1210)) * step(s1209, 0.0599999987)));
(sc9f = ((s120f * 0.000300000014) * s120c));
}
else
{
bool s1454 = s120d;
if (s1454)
{
(s1454 = (s1208 < 1.5));
}
if (s1454)
{
float s1216 = ((_uvRest.z * 0.970000029) + (abs(_uvRest.x) * 0.25));
float s1512 = ((s1216 - 0.0920000002) / 0.0299999993);
float s1217 = ((exp((-(s1512 * s1512))) * smoothstep(0.0549999997, 0.0850000009, s1209)) * smoothstep(0.135000005, 0.100000001, s1209));
float s1218 = sin(((s1216 * 620.0) + (5.0 * f_onde((_uvRest.xy * 45.0)))));
(sc9f = ((((s120f - 0.5) * 0.000500000024) + ((s1217 * s1218) * 0.00100000005)) * s120c));
(s119d *= ((0.800000012 + (0.25999999 * s120e)) + (0.159999996 * s120f)));
(s119d *= (1.0 - ((0.219999999 * s1217) * smoothstep(0.200000003, -0.899999976, s1218))));
float s1219 = ((smoothstep(0.5, 0.779999971, s1210) * max(smoothstep(0.135000005, 0.165000007, s1216), smoothstep(-0.0850000009, -0.104999997, _uvRest.z))) * smoothstep(0.100000001, 0.0599999987, s1209));
(s119d = lerp(s119d, ((s119d * 1.45000005) + 0.0350000001), (s1219 * 0.699999988)));
(sc9a += ((0.100000001 * s120f) + (0.119999997 * s1219)));
if ((s1208 > 0.5))
{
(sc9a = 0.850000024);
(sc9f += ((0.00079999998 * s120c) * s120f));
}
else
{
float s121a = ((((s1212 - 0.145999998) + ((s1213 * s1213) * 9.0)) + ((s1209 - 0.0700000003) * 0.349999994)) * 1000.0);
float s121b = (((s1212 - 0.061999999) + ((s1209 - 0.115000002) * 1.5)) * 1000.0);
if ((abs(s121a) < abs(s120a)))
{
(s120a = s121a);
}
bool s1455 = (abs(s1213) > 0.0240000002);
if (s1455)
{
(s1455 = (abs(s121b) < abs(s120a)));
}
if (s1455)
{
(s120a = s121b);
}
(sc9f += (((smoothstep(-0.600000024, 0.400000006, s121a) * 0.000600000028) + ((smoothstep(0.400000006, -0.600000024, s121b) * step(0.0240000002, abs(s1213))) * 0.000600000028)) * s1215));
(s120c = max(s120c, s1215));
float s121c = abs((abs(s120a) - 2.20000005));
float s1456 = {0};
if ((abs((s120a - s121a)) < 0.00999999978))
{
(s1456 = (s1213 * 1000.0));
}
else
{
float s1457 = {0};
if ((abs((s120a - s121b)) < 0.00999999978))
{
(s1457 = (s1209 * 1200.0));
}
else
{
(s1457 = (_uvUvp.x * 1000.0));
}
(s1456 = s1457);
}
float s121d = (smoothstep(0.75, 0.25, s121c) * step(0.340000004, frac((s1456 / 3.79999995))));
(sc9f -= ((0.00109999999 * smoothstep(1.10000002, 0.0, abs(s120a))) * s120c));
(sc9f += ((0.000500000024 * s121d) * s120c));
(s119d *= (1.0 - ((0.449999988 * smoothstep(1.20000005, 0.100000001, abs(s120a))) * s120c)));
(s119d = lerp(s119d, ((s119d * 1.89999998) + 0.0599999987), ((s121d * 0.75) * s120c)));
}
}
else
{
if ((s1208 > 1.5))
{
float s1458 = {0};
if (s120d)
{
(s1458 = 0.800000012);
}
else
{
(s1458 = 0.360000014);
}
(sc9a = s1458);
if (s120d)
{
(s119d *= (0.779999971 + (0.400000006 * step(0.5, frac((((_uvRest.x + (_uvRest.y * 1.70000005)) + _uvRest.z) * 260.0))))));
}
}
else
{
(sc9a = (s1207.w + (0.100000001 * s120e)));
(s119d *= (0.930000007 + (0.100000001 * s120e)));
if ((s1208 < 0.5))
{
(sc9f += (((0.00159999996 * smoothstep(-0.000500000024, 0.000899999985, (s1213 - 0.00800000038))) * smoothstep(0.0850000009, 0.100000001, s1209)) * s1215));
}
int s121e = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) - 1);
bool s145a = (s121e >= 0);
if (s145a)
{
(s145a = (s1213 > 0.0));
}
bool s1459 = s145a;
if (s1459)
{
(s1459 = (s1209 < 0.109999999));
}
if (s1459)
{
float s145b = {0};
if ((_uvRest.x > 0.0))
{
(s145b = -0.0120000001);
}
else
{
(s145b = 0.0120000001);
}
float2 s121f = f_scritta_int(s121e, vec2_ctor((((-_uvRest.x) / abs(_uvRest.x)) * s1212), s1209), vec2_ctor(s145b, 0.0469999984), 0.0900000036);
float s1220 = smoothstep(0.25, 0.75, max(s121f.x, s121f.y));
float3 s145c = {0, 0, 0};
if ((dot(s1207.xyz, float3(0.300000012, 0.550000012, 0.150000006)) < 0.219999999))
{
(s145c = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s145c = float3(0.0149999997, 0.0149999997, 0.0149999997));
}
(s119d = lerp(s119d, s145c, s1220));
}
float s1221 = (smoothstep(0.800000012, 0.839999974, f_onde(vec2_ctor(((_uvRest.z * 300.0) + (_uvRest.y * 900.0)), ((_uvRest.y * 60.0) + (_uvRest.x * 40.0))))) * smoothstep(0.119999997, 0.0500000007, s1209));
(s119d = lerp(s119d, ((s119d * 0.699999988) + 0.159999996), ((s1221 * 0.5) * s120c)));
(sc9a += ((0.25 * s1221) * s120c));
}
}
}
}
float s1222 = max(s1214, ((fwidth(s1213) * exp2(_uuScarto)) * 1000.0));
bool s145d = (!s120d);
if (s145d)
{
(s145d = (s119f > 0.00100000005));
}
if (s145d)
{
float s1223 = (s119f * (1.0 - smoothstep(0.540000021, 1.64999998, s1222)));
float s1224 = (s119f * (1.0 - smoothstep(1.70000005, 5.19999981, s1222)));
float s1225 = ((s120f - 0.5) * s1223);
float s1226 = (s120e - 0.5);
bool s1227 = (min(_uvUvp.x, _uvUvp.y) > 0.949899971);
if ((s1208 < 1.5))
{
float s1228 = ((1.0 - smoothstep(0.0199999996, 1.0, _uvUvp.y)) * s119f);
float s1229 = (1.0 - smoothstep(0.00100000005, 0.00999999978, abs((s1209 - 0.0260000005))));
float s122a = (1.0 - smoothstep(0.00100000005, 0.0130000003, abs(((s1209 - 0.119999997) - (0.0419999994 * s1212)))));
float s122b = (max(s1229, s122a) * s1224);
float s122c = max(s1228, (0.560000002 * s122b));
(sc9c *= (1.0 - (0.560000002 * s122c)));
float s122d = max(smoothstep(0.103, 0.158000007, s1212), (1.0 - smoothstep(-0.108000003, -0.075000003, s1212)));
float s122e = max(s122d, smoothstep(0.0250000004, 0.0460000001, abs(s1213)));
float s122f = ((s122e * (1.0 - smoothstep(0.0359999985, 0.0900000036, s1209))) * smoothstep(0.319999993, 0.680000007, s1210));
float s1230 = abs((frac(((((270.0 * s1209) + (15.0 * s1212)) + (7.0 * abs(s1213))) + (0.189999998 * s1226))) - 0.5));
float s1231 = (((1.0 - smoothstep(0.0149999997, 0.140000001, s1230)) * s122f) * s1223);
float3 s1232 = (s119d * ((0.949999988 + (0.0719999969 * s1226)) + (0.0520000011 * s1225)));
(s1232 = lerp(s1232, vec3_ctor(dot(s119d, float3(0.230000004, 0.680000007, 0.0900000036))), 0.0469999984));
(s119d = (lerp(s119d, s1232, s119f) * (1.0 - (0.379999995 * s122c))));
(s119d = lerp(s119d, ((s119d * 0.680000007) + float3(0.136999995, 0.150999993, 0.158000007)), (s1231 * 0.709999979)));
float s145e = {0};
if ((s1208 < 0.5))
{
(s145e = 0.540000021);
}
else
{
(s145e = 0.610000014);
}
float s1233 = ((s145e + (0.0900000036 * s1226)) + (0.0949999988 * s1225));
float s1234 = max(0.0, ((sc9a - s1207.w) - (0.100000001 * s120e)));
(sc9a = lerp(sc9a, (((s1233 + (0.104999997 * s122f)) + (0.100000001 * s122c)) + s1234), s119f));
(sc9f += (((0.00013 * s1225) - (0.000220000002 * s1231)) - (0.000349999988 * s122b)));
}
else
{
if ((s1208 > 3.5))
{
float s1235 = abs((frac((((590.0 * s1209) + (34.0 * s1212)) - (0.0799999982 * s1226))) - 0.5));
float s1236 = ((0.25 - s1235) * s1223);
float s145f = {0};
if (s1227)
{
(s145f = 0.419999987);
}
else
{
(s145f = 0.219999999);
}
float3 s1237 = lerp(s119d, float3(0.460000008, 0.50999999, 0.560000002), s145f);
(s119d = (lerp(s119d, s1237, s119f) * ((1.0 + (0.219999999 * s1236)) + (0.0549999997 * s1225))));
(sc9b = lerp(sc9b, 0.75999999, s119f));
(sc9a = lerp(sc9a, ((0.414999992 + (0.140000001 * s1236)) + (0.0799999982 * s1225)), s119f));
(sc9f += (s1236 * 0.000150000007));
}
else
{
if ((s1208 > 2.5))
{
float s1238 = (1.0 - smoothstep(0.0189999994, 0.0240000002, s1209));
float s1239 = smoothstep(0.0260000005, 0.0520000011, abs((s1212 - 0.0109999999)));
float s123a = abs((frac(((56.0 * s1212) + (8.0 * abs(s1213)))) - 0.5));
float s123b = ((((1.0 - smoothstep(0.0430000015, 0.129999995, s123a)) * s1238) * s1239) * s1224);
float s123c = (((1.0 - smoothstep(0.00200000009, 0.00899999961, s1209)) * s1239) * s119f);
(s119d *= ((1.0 - (0.379999995 * s123b)) + (0.100000001 * s1225)));
(s119d += (float3(0.0219999999, 0.0240000002, 0.0260000005) * s123c));
(sc9c *= (1.0 - (0.340000004 * s123b)));
float s1460 = {0};
if (s1227)
{
(s1460 = 0.74000001);
}
else
{
(s1460 = 0.860000014);
}
(sc9a = lerp(sc9a, ((s1460 + (0.0500000007 * s1225)) - (0.119999997 * s123b)), s119f));
(sc9f += ((0.000230000005 * s1225) - (0.000850000011 * s123b)));
}
else
{
float s123d = ((0.25 - abs((frac(((242.0 * s1209) + (15.0 * s1213))) - 0.5))) * s1223);
(s119d *= ((1.0 + (0.180000007 * s123d)) + (0.0649999976 * s1225)));
(sc9a = lerp(sc9a, ((0.50999999 + (0.0649999976 * s1226)) + (0.115000002 * s123d)), s119f));
(sc9f += (0.000300000014 * s123d));
}
}
}
}
float s123e = ((f_onde(vec2_ctor(((s1212 * 62.0) + (s1209 * 21.0)), ((s1213 * 74.0) + (s1209 * 83.0)))) * 0.620000005) + (f_onde(vec2_ctor(((s1212 * 171.0) - (s1209 * 60.0)), ((s1213 * 160.0) + (s1209 * 214.0)))) * 0.379999995));
float s123f = ((smoothstep(0.0489999987, 0.00600000005, (s1209 + (0.0340000018 * (s123e - 0.5)))) * smoothstep(0.560000002, 0.689999998, s123e)) * step(0.00150000001, s1209));
(s119d = lerp(s119d, float3(0.779999971, 0.829999983, 0.899999976), (s123f * 0.779999971)));
(sc9a = lerp(sc9a, 0.860000014, s123f));
(sc9b *= (1.0 - s123f));
(sc9f += ((s123f * 0.000600000028) * s1215));
if (s120d)
{
(s119d *= (1.0 - (0.25 * smoothstep(0.0949999988, 0.0299999993, s1209))));
}
}
else
{
FLATTEN if ((s119b == 20))
{
float s1240 = (_uvUvp.x * 32.0);
float s1241 = floor(s1240);
float s1242 = clamp(((frac(s1240) - 0.0199999996) / 0.959999979), 0.0, 0.999000013);
float s1243 = clamp(((frac((_uvUvp.y * 16.0)) - 0.00999999978) / 0.980000019), 0.0, 1.0);
float s1244 = floor(((_uvChi.x / 5.0) + 0.00999999978));
float s1245 = (_uvChi.x - (s1244 * 5.0));
float3 s1246 = pow(gl_texture2DFetch(_utinteT, ivec2_ctor_int_int(int_ctor(((s1244 * 5.0) + 0.5)), int_ctor((_uvChi.y + 0.5))), 0).xyz, float3(2.20000005, 2.20000005, 2.20000005));
(s1246 = max(s1246, float3(0.0130000003, 0.0104999999, 0.00899999961)));
bool s1461 = (s1245 > 0.5);
if (s1461)
{
(s1461 = (s1245 < 1.5));
}
if (s1461)
{
(s119d = (f_tinta(0.0).xyz * (0.699999988 + (0.400000006 * abs(sin((s1242 * 22.0)))))));
(sc9a = 0.800000012);
}
else
{
float s1247 = step(1.5, s1244);
float s1248 = floor((s1241 / 8.0));
float s1462 = {0};
if ((s1248 < 0.5))
{
(s1462 = 5.0);
}
else
{
float s1463 = {0};
if ((s1248 < 1.5))
{
(s1463 = 12.0);
}
else
{
float s1464 = {0};
if ((s1248 < 2.5))
{
(s1464 = 34.0);
}
else
{
(s1464 = 64.0);
}
(s1463 = s1464);
}
(s1462 = s1463);
}
float s1249 = s1462;
float s124a = step(1.5, s1248);
float s124b = ((s1242 * s1249) + (((s1242 * (1.0 - s1242)) * s1249) * ((0.135000005 * sin((((s1243 * (7.0 + (s1247 * 2.0))) + s1241) + (2.5999999 * s1242)))) + ((s124a * 0.0500000007) * sin((((s1243 * 13.0) + (s1242 * 9.0)) + (s1241 * 2.0)))))));
float s124c = floor(s124b);
float s124d = f_caso(vec2_ctor((s124c + 0.5), (s1241 + 0.5)));
float s124e = f_caso(vec2_ctor(((s1241 * 3.0) + 1.5), (s124c + 7.5)));
float s124f = max((fwidth(s124b) * exp2(_uuScarto)), 0.00100000005);
float s1250 = f_caso(vec2_ctor((floor((s124b / 5.0)) + 0.5), (s1241 + 9.5)));
float s1251 = step(floor((_uvUvp.y * 16.0)), 0.5);
float s1252 = (s119f * (1.0 - smoothstep(0.5, 1.39999998, s124f)));
if ((s1244 == 2.0))
{
float s1253 = (s119f * (1.0 - s1252));
(s124d = lerp(s124d, (0.349999994 + (0.300000012 * frac((s1241 * 0.617999971)))), (0.730000019 * s1253)));
(s124e = lerp(s124e, 0.5, (0.519999981 * s1253)));
}
if ((s119e < 14.0))
{
float s1254 = max((fwidth(s1243) * exp2(_uuScarto)), 0.00400000019);
float s1255 = smoothstep(lerp(0.550000012, 0.219999999, s1251), 1.0, s1243);
float s1256 = smoothstep(0.289999992, 0.50999999, abs((s1242 - 0.5)));
float s1465 = {0};
if ((s1247 > 0.5))
{
(s1465 = (0.460000008 + (0.540000021 * s124d)));
}
else
{
(s1465 = (0.660000026 + (0.340000004 * s124d)));
}
float s1257 = (clamp((((lerp(s1465, (1.0 - (0.460000008 * ((0.349999994 * s124d) + (0.649999976 * s1250)))), s124a) - s1243) / s1254) + 0.5), 0.0, 1.0) * clamp((((s1243 - (lerp(lerp(0.159999996, 0.0700000003, s1251), 0.300000012, ((step(1.5, s1244) * step(s1244, 2.5)) * step(0.5, s1248))) * s124e)) / s1254) + 0.5), 0.0, 1.0));
float s1466 = {0};
if ((s1248 < 0.5))
{
(s1466 = 0.620000005);
}
else
{
float s1467 = {0};
bool s1468 = (s1244 > 1.5);
if (s1468)
{
(s1468 = (s1244 < 2.5));
}
if (s1468)
{
(s1467 = 0.340000004);
}
else
{
(s1467 = 0.540000021);
}
(s1466 = s1467);
}
float s1258 = (s1466 - ((lerp(0.460000008, 0.219999999, (step(1.5, s1244) * step(s1244, 2.5))) * max(max(s1255, (s1256 * smoothstep(0.119999997, 0.5, s1243))), ((s124a * 0.550000012) * smoothstep(0.100000001, 0.449999988, s1243)))) * (0.349999994 + lerp(s124e, ((s1250 * 0.600000024) + (s124e * 0.600000024)), s124a))));
float s1259 = (((s1258 - abs((frac(s124b) - 0.5))) / s124f) + 0.5);
(s1257 *= lerp(lerp(1.0, min(1.0, (2.0 * s1258)), s119f), clamp(s1259, 0.0, 1.0), s1252));
if ((s1257 < 0.119999997))
{
discard;
}
(sfed = smoothstep(0.119999997, 0.75, s1257));
}
float s1469 = {0};
bool s146a = (s1244 > 1.5);
if (s146a)
{
(s146a = (s1244 < 2.5));
}
if (s146a)
{
(s1469 = 0.720000029);
}
else
{
float s146b = {0};
if ((s1248 < 0.5))
{
(s146b = 0.74000001);
}
else
{
(s146b = 0.360000014);
}
(s1469 = s146b);
}
float s146c = {0};
if ((s1245 > 2.5))
{
(s146c = 1.20000005);
}
else
{
float s146d = {0};
if ((s1245 > 1.5))
{
(s146d = 0.720000029);
}
else
{
(s146d = 1.0);
}
(s146c = s146d);
}
float s1513 = (abs((frac(s124b) - 0.5)) * 2.0);
(s119d = ((((((s1246 * lerp(lerp(s1469, 0.899999976, s1251), 1.0, smoothstep(0.0, 0.419999987, s1243))) * lerp(1.0, (0.620000005 + (0.75999999 * s124d)), (0.25 + (0.75 * s1252)))) * lerp(1.0, (0.74000001 + (0.519999981 * s1250)), (s124a * (0.400000006 + (0.600000024 * s119f))))) * (1.0 - ((0.300000012 * s1252) * (s1513 * s1513)))) * (0.860000014 + (0.280000001 * f_onde(vec2_ctor(((((s124b * 0.449999988) * 11.0) / s1249) + s1241), (s1243 * 9.0)))))) * s146c));
(s119d += ((s1246 * 0.100000001) * smoothstep(0.550000012, 1.0, s1243)));
float s146e = {0};
bool s146f = (s1245 > 1.5);
if (s146f)
{
(s146f = (s1245 < 2.5));
}
if (s146f)
{
(s146e = 0.449999988);
}
else
{
(s146e = 1.0);
}
(sfec = ((s146e * smoothstep(0.0199999996, 0.300000012, s1243)) * (0.600000024 + (0.800000012 * s124d))));
(sc9a = 0.680000007);
{
float s125a = gl_texture2DFetch(_uossaT, ivec2_ctor_int_int(207, int_ctor((_uvChi.y + 0.5))), 0).w;
if ((s125a > 0.00999999978))
{
float s1470 = {0};
bool s1471 = (s1244 > 1.5);
if (s1471)
{
(s1471 = (s1244 < 2.5));
}
if (s1471)
{
(s1470 = 1.0);
}
else
{
(s1470 = (0.550000012 * step(_uvRest.y, 1.72000003)));
}
float s125b = ((s1470 * s125a) * smoothstep(0.300000012, 0.949999988, ((s1243 + (0.5 * (s124d - 0.5))) + (0.349999994 * (f_onde((_uvRest.xy * 90.0)) - 0.5)))));
(s119d = lerp(s119d, float3(0.800000012, 0.850000024, 0.910000026), min(0.899999976, s125b)));
(sfec *= (1.0 - s125b));
}
}
(sc9c = lerp(lerp(0.449999988, 0.949999988, s1251), 1.0, smoothstep(0.0, 0.5, s1243)));
float3 s125c = f_fibraCapelli(s1242, s1243, s1241, s1252, s1247, s1249);
(s119d *= (s125c.x * lerp(float3(1.0, 1.0, 1.0), lerp(float3(0.860000014, 0.860000014, 0.889999986), float3(1.04999995, 1.01999998, 0.980000019), smoothstep(0.0799999982, 0.949999988, s1243)), s119f)));
if ((s1244 == 2.0))
{
float s125d = smoothstep(0.200000003, 0.699999988, dot(s1246, float3(0.213, 0.714999974, 0.0719999969)));
float s125e = max(s119d.x, max(s119d.y, s119d.z));
float s125f = smoothstep(0.0199999996, 0.300000012, s1243);
float s1260 = smoothstep(0.579999983, 0.980000019, s1243);
(s119d *= lerp(1.0, ((0.779999971 + (0.219999999 * s125f)) / (1.0 + (0.670000017 * max(0.0, (s125e - 0.400000006))))), s119f));
(sfec *= lerp(1.0, (lerp(0.689999998, 0.340000004, s125d) * (1.0 - (0.419999987 * s1260))), s119f));
(sc9a += (0.0799999982 * s119f));
(sfed *= lerp(1.0, ((0.600000024 + (0.400000006 * s125f)) * (1.0 - (0.319999993 * s1260))), s119f));
}
bool s1472 = (s1245 > 3.5);
if (s1472)
{
(s1472 = (s1244 == 1.0));
}
if (s1472)
{
(s119d *= lerp(0.519999981, 0.779999971, smoothstep(0.100000001, 0.839999974, s1243)));
(sc9a = 0.75999999);
(sfec *= 0.25999999);
}
(sfea = vec3_ctor(((frac(s124b) - 0.5) + s125c.y), ((s124d - 0.5) + s125c.z), s1252));
}
}
else
{
FLATTEN if ((s119b == 6))
{
float3 s1261 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, 7.0)).xyz;
float4 s1262 = f_tinta(0.0);
float s1263 = ((s1261.y * 0.949999988) + ((s1261.x - 0.5) * 1.5));
bool s1473 = (s119e < 14.0);
if (s1473)
{
(s1473 = (s1263 < 0.340000004));
}
if (s1473)
{
discard;
}
{
float s1264 = f_grezza(56.0).w;
bool s1474 = (s1264 > 0.200000003);
if (s1474)
{
(s1474 = (s1264 < 0.5));
}
if (s1474)
{
float s1475 = {0};
if ((s1264 > 0.349999994))
{
(s1475 = 1.24000001);
}
else
{
(s1475 = 1.0);
}
float s1265 = s1475;
float s1266 = (1.54999995 + ((0.194000006 - (0.00400000019 * cos(atan_emu(_uvRest.x, _uvRest.z)))) * s1265));
if ((abs((_uvRest.y - s1266)) < (0.0329999998 * s1265)))
{
discard;
}
}
bool s1476 = (s1264 > 0.5);
if (s1476)
{
float s1477 = {0};
if ((s1264 > 0.899999976))
{
(s1477 = 1.64999998);
}
else
{
(s1477 = (1.70500004 + (0.0199999996 * sin((_uvRest.x * 90.0)))));
}
(s1476 = (_uvRest.y > s1477));
}
if (s1476)
{
discard;
}
}
{
float s1267 = atan_emu(_uvRest.x, (_uvRest.z - 0.00999999978));
float s1268 = ((f_onde(vec2_ctor((s1267 * 95.0), (_uvRest.y * 16.0))) * 0.600000024) + (f_onde(vec2_ctor(((s1267 * 210.0) + 3.0), (_uvRest.y * 26.0))) * 0.400000006));
(s1261.x = lerp(s1261.x, clamp(((s1261.x * 0.550000012) + (s1268 * 0.550000012)), 0.0, 1.0), s119f));
}
(s119d = ((s1262.xyz * ((0.200000003 + ((1.54999995 * s1261.x) * s1261.x)) + (0.150000006 * s1261.x))) * (0.800000012 + (0.340000004 * f_onde((_uvRest.xy * 38.0))))));
(sc9a = lerp(0.620000005, 0.460000008, s1261.x));
(sc9d = 0.349999994);
(sc9f = ((s1261.x * 0.00219999999) * s119f));
(sc9c *= (0.449999988 + (0.550000012 * s1261.x)));
}
else
{
float3 s1269 = gl_texture2DArray(_umasch, vec3_ctor(_uvUvp, float_ctor_int(min(s119a, 7)))).xyz;
float4 s126a = f_tinta(0.0);
if (s119c)
{
float3 s126b = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
(s126a = vec4_ctor(f_lin_float4(f_grezza(35.0)), 0.949999988));
float s126c = (f_onde((_uvRest.xy * 90.0)) * 0.159999996);
(s126a.xyz = lerp(s126a.xyz, f_lin_float4(f_grezza(36.0)), max(smoothstep(1.05999994, 0.899999976, (length(((s126b - float3(0.0, 1.63499999, 0.135000005)) / float3(0.104999997, 0.075000003, 0.0850000009))) + s126c)), smoothstep(1.04999995, 0.850000024, (length(((s126b - float3(0.119999997, 1.83800006, 0.0219999999)) / float3(0.0280000009, 0.0309999995, 0.0219999999))) + s126c)))));
(s126a.xyz *= lerp(1.0, 0.550000012, smoothstep(1.25, 0.949999988, length(((s126b - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0260000005, 0.0299999993, 0.0299999993))))));
}
(s119d = s126a.xyz);
(sc9a = s126a.w);
bool s126d = (s119a < 6);
bool s1478 = s11a4;
if (s1478)
{
(s1478 = (s119a < 2));
}
if (s1478)
{
(s1269.y = 0.0);
}
float s1479 = {0};
if ((s119b == 15))
{
(s1479 = 0.620000005);
}
else
{
(s1479 = 1.0);
}
(sc99 = s1479);
float4 s126e = f_tinta(1.0);
float4 s126f = f_tinta(2.0);
float4 s1270 = f_tinta(3.0);
if ((s119b == 2))
{
bool s147a = (s119a == 2);
if (s147a)
{
(s147a = (_uvUvp.y > 0.644999981));
}
bool s1271 = s147a;
float s1272 = abs(_uvRest.x);
float2 s147b = {0, 0};
if ((s119a == 2))
{
float2 s147c = {0, 0};
if (s1271)
{
(s147c = vec2_ctor((atan_emu((((s1272 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), (_uvRest.z + 0.00999999978)) * 0.636600018), lerp((_uvRest.y * 11.0), (((_uvRest.y - s1272) * 7.5999999) + 6.21000004), smoothstep(0.170000002, 0.25999999, s1272))));
}
else
{
(s147c = vec2_ctor((atan_emu(_uvRest.x, (_uvRest.z + 0.00999999978)) * 1.7507), (_uvRest.y * 11.0)));
}
(s147b = s147c);
}
else
{
(s147b = (_uvRest.xy * 11.0));
}
float2 s1273 = s147b;
float2 s1274 = frac(s1273);
float2 s1275 = (smoothstep(float2(0.0, 0.0), float2(0.0199999996, 0.0199999996), s1274) * smoothstep(float2(0.519999981, 0.519999981), float2(0.5, 0.5), s1274));
float2 s1276 = (smoothstep(float2(0.699999988, 0.699999988), float2(0.709999979, 0.709999979), s1274) * smoothstep(float2(0.75999999, 0.75999999), float2(0.75, 0.75), s1274));
float s1277 = lerp(1.0, (0.800000012 + (0.400000006 * step(0.5, frac(((s11a0.x + s11a0.y) * 0.219999999))))), s119f);
(s119d = lerp(s119d, s126e.xyz, ((0.5 * s1275.x) * s1277)));
(s119d = lerp(s119d, s126e.xyz, ((0.5 * s1275.y) * (1.79999995 - s1277))));
(s119d = lerp(s119d, s126f.xyz, (0.600000024 * max(s1276.x, s1276.y))));
}
else
{
if ((s119b == 3))
{
bool s147d = (s119a == 2);
if (s147d)
{
(s147d = (_uvUvp.y > 0.644999981));
}
bool s1278 = s147d;
float s1279 = abs(_uvRest.x);
float s127a = ((((s1279 - 0.209999993) * 0.694999993) - ((_uvRest.y - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s147e = {0};
if (s1278)
{
(s147e = lerp(_uvRest.y, (1.42999995 - s127a), smoothstep(0.0, 0.075000003, (s127a + 0.0120000001))));
}
else
{
(s147e = _uvRest.y);
}
float s127b = s147e;
float s127c = (atan_emu((((s1279 + (_uvRest.y * 0.899999976)) - 1.51199996) / 1.34500003), ((_uvRest.z + 0.00999999978) - (s127a * 0.149000004))) * 0.636600018);
float s127d = step(abs((s127b - 1.34000003)), 0.0549999997);
float s127e = (step(abs((s127b - 1.26199996)), 0.00999999978) + step(abs((s127b - 1.41799998)), 0.00999999978));
float s147f = {0};
if (s1278)
{
(s147f = (s127c + 0.5));
}
else
{
(s147f = (atan_emu(_uvRest.x, (_uvRest.z + 0.0199999996)) * 1.70000005));
}
float2 s127f = vec2_ctor(s147f, (((s127b - 1.34000003) / 0.109999999) + 0.5));
float s1280 = (s127d * f_norve(s127f));
(s1280 = max(s1280, (s127e * step(0.5, frac(((s127f.x * 6.0) + (step(0.5, frac((s127b * 100.0))) * 0.5)))))));
float s1480 = {0};
if (s1278)
{
(s1480 = (s127c * 3.0));
}
else
{
(s1480 = (atan_emu(_uvRest.x, _uvRest.z) * 5.5));
}
float s1281 = (((1.0 - s127d) * step(length((frac(vec2_ctor(s1480, (s127b * 24.0))) - 0.5)), 0.109999999)) * step(s127b, 1.24000001));
(s119d = lerp(s119d, s126e.xyz, clamp((s1280 + s1281), 0.0, 1.0)));
(s119d = lerp(s119d, s126f.xyz, (s127e * (1.0 - s1280))));
}
else
{
if ((s119b == 4))
{
float s1282 = (_uvRest.y + (_uvRest.x * 0.550000012));
float s1283 = frac(((s1282 * 1.89999998) + (0.200000003 * sin((_uvRest.x * 9.0)))));
float3 s1481 = {0, 0, 0};
if ((s1283 < 0.300000012))
{
(s1481 = s126a.xyz);
}
else
{
float3 s1482 = {0, 0, 0};
if ((s1283 < 0.5))
{
(s1482 = s126e.xyz);
}
else
{
float3 s1483 = {0, 0, 0};
if ((s1283 < 0.620000005))
{
(s1483 = s126f.xyz);
}
else
{
float3 s1484 = {0, 0, 0};
if ((s1283 < 0.800000012))
{
(s1484 = s1270.xyz);
}
else
{
(s1484 = s126a.xyz);
}
(s1483 = s1484);
}
(s1482 = s1483);
}
(s1481 = s1482);
}
(s119d = s1481);
float s1284 = (step(0.800000012, s1283) * step(0.5, frac(((_uvRest.x * 9.0) + (step(0.5, frac((_uvRest.y * 14.0))) * 0.5)))));
(s119d = lerp(s119d, s126f.xyz, s1284));
}
else
{
if ((s119b == 12))
{
float2 s1285 = vec2_ctor((atan_emu(_uvRest.x, _uvRest.z) * 9.0), (_uvRest.y * 30.0));
float2 s1286 = floor(s1285);
float2 s1287 = ((frac(s1285) - 0.5) - ((vec2_ctor(f_caso(s1286), f_caso((s1286 + 9.0))) - 0.5) * 0.5));
float s1288 = length(s1287);
float s1289 = atan_emu(s1287.y, s1287.x);
float s128a = smoothstep(0.0199999996, -0.0199999996, ((s1288 - 0.200000003) - (0.0599999987 * cos((s1289 * 5.0)))));
(s119d = lerp(s119d, s126f.xyz, (s128a * 0.899999976)));
(s119d = lerp(s119d, float3(0.800000012, 0.600000024, 0.100000001), smoothstep(0.0799999982, 0.0599999987, s1288)));
}
else
{
if ((s119b == 13))
{
float2 s128b = ((_uvRest.xy * 7.0) + (_uvRest.z * 3.0));
float s128c = ((f_onde(s128b) * 0.699999988) + (f_onde((s128b * 2.29999995)) * 0.300000012));
(s119d = lerp(s119d, s126e.xyz, smoothstep(0.5, 0.519999981, s128c)));
}
else
{
if ((s119b == 14))
{
float2 s128d = ((_uvRest.xy + (_uvRest.z * 0.699999988)) * 34.0);
float2 s128e = floor(s128d);
float2 s128f = (frac(s128d) - 0.5);
float s1290 = length((s128f + ((vec2_ctor(f_caso(s128e), f_caso((s128e + 3.0))) - 0.5) * 0.400000006)));
(s119d = lerp(s119d, s126e.xyz, ((smoothstep(0.400000006, 0.340000004, s1290) * smoothstep(0.159999996, 0.219999999, s1290)) * step(0.25, (f_caso((s128e + 5.0)) + (0.300000012 * sin((atan_emu(s128f.y, s128f.x) * 3.0))))))));
(s119d = lerp(s119d, ((s126f.xyz * 0.600000024) + (s119d * 0.300000012)), smoothstep(0.200000003, 0.140000001, s1290)));
}
else
{
if ((s119b == 16))
{
(s119d = lerp(s119d, s126e.xyz, step(0.5, frac((_uvRest.y * 9.0)))));
}
}
}
}
}
}
}
bool s1485 = s126d;
if (s1485)
{
(s1485 = (s119b != 5));
}
if (s1485)
{
bool s1291 = (s119a == 5);
bool s1292 = (s119a == 2);
bool s1489 = (!s1292);
if (s1489)
{
(s1489 = (!s1291));
}
bool s1488 = s1489;
if (s1488)
{
(s1488 = (s119b != 4));
}
bool s1487 = s1488;
if (s1487)
{
(s1487 = (s119b != 13));
}
bool s1486 = s1487;
if (s1486)
{
(s1486 = (s119b != 14));
}
if (s1486)
{
(s119d = lerp(s119d, s126e.xyz, smoothstep(0.400000006, 0.600000024, s1269.x)));
}
if (s1291)
{
(sfeb = f_dirndl(s119d, s126e.xyz, s1270.xyz, s119f));
if ((_uvRest.y > 0.99000001))
{
(sc9e.xy = lerp(sc9e.xy, float2(0.5, 0.5), 0.800000012));
(sc9c = lerp(sc9c, 1.0, 0.699999988));
}
}
else
{
if ((!s1292))
{
(s119d = lerp(s119d, s126f.xyz, smoothstep(0.400000006, 0.600000024, s1269.y)));
}
}
bool s148c = s1292;
if (s148c)
{
(s148c = (s1270.w > 0.0199999996));
}
bool s148b = s148c;
if (s148b)
{
(s148b = (_uvRest.y < 1.53999996));
}
bool s148a = s148b;
if (s148a)
{
(s148a = (abs(_uvRest.x) < 0.170000002));
}
if (s148a)
{
float s1293 = abs(_uvRest.x);
float s148d = {0};
if ((_uvRest.z > 0.0))
{
(s148d = 0.0879999995);
}
else
{
(s148d = (lerp(0.0, 0.0879999995, clamp(((_uvRest.y - 1.20000005) / 0.280000001), 0.0, 1.0)) + ((step(_uvRest.y, 1.20000005) * (1.20000005 - _uvRest.y)) * 0.340000004)));
}
float s1294 = s148d;
float s1295 = max((fwidth(s1293) * exp2(_uuScarto)), 0.00039999999);
float s1296 = smoothstep((0.0175000001 + s1295), (0.0175000001 - s1295), abs((s1293 - s1294)));
float s1297 = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00039999999);
if ((_uvRest.z > 0.0))
{
(s1296 = max(s1296, (smoothstep((0.0189999994 + s1297), (0.0189999994 - s1297), abs((_uvRest.y - 1.28499997))) * step(s1293, 0.0879999995))));
}
float s1298 = (((smoothstep(0.0144999996, 0.0135000004, abs((s1293 - s1294))) * smoothstep(0.0115, 0.0125000002, abs((s1293 - s1294)))) * s119f) * step(0.400000006, frac((_uvRest.y * 170.0))));
(s119d = lerp(s119d, ((s1270.xyz * (0.860000014 + (0.219999999 * f_onde((_uvRest.xy * 320.0))))) * (1.0 + (0.5 * s1298))), s1296));
(sc9a = lerp(sc9a, 0.5, s1296));
(sc9f += (s1296 * 0.00159999996));
}
else
{
bool s148f = s1292;
if (s148f)
{
(s148f = (s119b == 2));
}
bool s148e = s148f;
if (s148e)
{
(s148e = (s1269.y > 0.5));
}
if (s148e)
{
(s119d *= 0.800000012);
}
}
bool s1490 = (s119a == 1);
if (s1490)
{
(s1490 = (s1269.z > 0.5));
}
if (s1490)
{
(s119d = (s126e.xyz * 0.699999988));
}
}
bool s1492 = (s119b == 1);
if ((!s1492))
{
(s1492 = (s119b == 3));
}
bool s1491 = s1492;
if ((!s1491))
{
bool s1495 = (s119a == 7);
if (s1495)
{
(s1495 = (s119b == 0));
}
bool s1494 = s1495;
if (s1494)
{
(s1494 = (_uvChi.x > 34.5));
}
bool s1493 = s1494;
if (s1493)
{
(s1493 = (_uvChi.x < 39.5));
}
(s1491 = s1493);
}
FLATTEN if (s1491)
{
float2 s1299 = (s11a0 * float2(0.200000003, 0.239999995));
float s129a = abs((frac(s1299.x) - 0.5));
float s129b = (sqrt(max(0.0, (0.25 - (s129a * s129a)))) * (0.699999988 + (0.300000012 * sin(((s1299.y + (s129a * 1.39999998)) * 6.28299999)))));
(sc9f = (((s129b * 0.00159999996) * s119f) * step(float_ctor_int(s119a), 6.0)));
(s119d *= lerp(1.0, (0.720000029 + (0.620000005 * s129b)), s119f));
(sc9a = 0.920000017);
(sc9d = 0.550000012);
}
else
{
FLATTEN if ((s119b == 5))
{
float s129c = ((f_onde((_uvUvp * float2(420.0, 110.0))) * 0.550000012) + (f_onde(((_uvUvp * float2(900.0, 260.0)) + 5.0)) * 0.449999988));
float s129d = f_onde(((_uvRest.xy * 46.0) + (_uvRest.z * 40.0)));
if ((s119a < 6))
{
(s119d = lerp(s119d, s126e.xyz, ((smoothstep(0.100000001, 0.075000003, length(vec2_ctor(_uvRest.x, ((_uvRest.y - 1.12) * 0.550000012)))) * step(0.0, _uvRest.z)) * step(float_ctor_int(s119a), 2.0))));
}
(s119d *= lerp(0.949999988, ((0.5 + (0.550000012 * s129c)) + (0.349999994 * s129d)), ((s119f * 0.600000024) + 0.400000006)));
(sc9f = (((s129c * 0.00200000009) + (s129d * 0.00300000003)) * s119f));
(sc9a = 0.970000029);
(sc9d = 1.0);
(sc9e.xy = lerp(sc9e.xy, float2(0.5, 0.5), 0.600000024));
}
else
{
FLATTEN if ((s119b == 11))
{
float s129e = ((f_onde((s11a0 * 0.159999996)) * 0.600000024) + (f_onde((s11a0 * 0.449999988)) * 0.400000006));
(s119d *= (0.75 + (0.400000006 * s129e)));
(sc9f = ((s129e * 0.000600000028) * s119f));
(sc9a = (0.620000005 + (0.200000003 * s129e)));
float s1496 = {0};
if ((s119a == 4))
{
(s1496 = smoothstep(0.0, 1.0, (sin((_uvUvp.x * 160.0)) * sin((_uvUvp.y * 160.0)))));
}
else
{
(s1496 = 0.0);
}
float s129f = s1496;
(s119d *= (1.0 + (0.0 * s129f)));
bool s1497 = (s119a == 4);
if (s1497)
{
(s1497 = (_uvChi.x == 20.0));
}
FLATTEN if (s1497)
{
f_cuoioGente(s119d, max((fwidth(s11a0.x) * exp2(_uuScarto)), (fwidth(s11a0.y) * exp2(_uuScarto))), s119f);
}
}
else
{
if ((s119b == 17))
{
(sc9a = 0.949999988);
(sc9d = 0.5);
float s12a0 = f_onde(((_uvRest.xy * 210.0) + (_uvRest.z * 170.0)));
(s119d *= (0.879999995 + (0.200000003 * s12a0)));
(sc9f = ((s12a0 * 0.00039999999) * s119f));
}
else
{
float4 s12a1 = f_grezza(59.0);
float s12a2 = {0};
float s12a3 = step(0.5, s12a1.z);
float s12a4 = max((fwidth(s11a0.x) * exp2(_uuScarto)), (fwidth(s11a0.y) * exp2(_uuScarto)));
float s12a5 = (1.0 - smoothstep(0.280000001, 0.75, s12a4));
float s12a6 = (1.0 - smoothstep(1.20000005, 4.0, s12a4));
float s12a7 = f_onde((s11a0 * 0.0350000001));
float s12a8 = ((f_onde((s11a0 * float2(0.620000005, 0.170000002))) * 0.5) + (f_onde(((s11a0 * float2(0.170000002, 0.620000005)) + 9.0)) * 0.5));
float s12a9 = (1.0 - (abs(((f_onde(((s11a0 * 0.061999999) + 3.0)) + (0.5 * f_onde((s11a0 * 0.150000006)))) - 0.75)) * 1.60000002));
float s12aa = sin(((s11a0.x + s11a0.y) * 3.5999999));
float s12ab = max(smoothstep(0.419999987, 0.469999999, abs((frac((s11a0.x / 6.0)) - 0.5))), smoothstep(0.419999987, 0.469999999, abs((frac((s11a0.y / 6.0)) - 0.5))));
if ((s119b == 15))
{
(sc9f = ((((0.000479999988 * s12a9) * s12a6) + (0.000300000014 * f_onde((s11a0 * 0.219999999)))) * s119f));
(sc9a = (0.620000005 + (0.119999997 * (s12a8 - 0.5))));
(sc9d = 0.119999997);
(s12a2 = (((0.899999976 + (0.159999996 * s12a7)) * (1.0 + ((s12aa * 0.0700000003) * s12a5))) * lerp(1.0, (0.899999976 + (0.200000003 * s12a8)), s12a6)));
}
else
{
(sc9f = ((((lerp((s12aa * 5.99999985e-05), (s12ab * 9.99999975e-05), s12a3) * s12a5) + ((lerp(0.000220000002, 0.000620000006, s12a3) * s12a9) * s12a6)) + (0.000549999997 * f_onde((s11a0 * float2(0.0500000007, 0.0340000018))))) * s119f));
(s12a2 = (((0.899999976 + (0.159999996 * s12a7)) * lerp(1.0, (0.800000012 + (0.400000006 * s12a8)), (s12a6 * 0.800000012))) * (1.0 + (lerp((s12aa * 0.100000001), ((-s12ab) * 0.129999995), s12a3) * s12a5))));
(sc9a = clamp((max(sc9a, lerp(0.819999993, 0.699999988, s12a3)) + (0.100000001 * (s12a8 - 0.5))), 0.600000024, 0.949999988));
(sc9d = lerp(0.300000012, 0.100000001, s12a3));
}
bool s1499 = (s119a < 2);
if (s1499)
{
(s1499 = (_uvChi.x == 15.0));
}
bool s1498 = s1499;
if (s1498)
{
bool s149a = (s119b == 0);
if ((!s149a))
{
(s149a = (s119b == 15));
}
(s1498 = s149a);
}
if (s1498)
{
f_giaccaNeve_int(s119d, s126a.xyz, s126e.xyz, s1270.xyz, (int_ctor(((s12a1.w * 255.0) + 0.5)) - 1), (s119b == 15), (s12a3 > 0.5), s12a4, s119f, s12a8, s12a9, smoothstep(0.400000006, 0.600000024, s1269.y));
}
bool s149c = (s119a == 2);
if (s149c)
{
(s149c = (_uvChi.x == 15.0));
}
bool s149b = s149c;
if (s149b)
{
bool s149d = (s119b == 0);
if ((!s149d))
{
(s149d = (s119b == 2));
}
(s149b = s149d);
}
if (s149b)
{
float4 s12ac = f_grezza(19.0);
int s12ad = int_ctor(((s12ac.w * 255.0) + 0.5));
bool s149e = (s12ad > 0);
if (s149e)
{
(s149e = (s12ad < 4));
}
if (s149e)
{
f_camiciaGente_int(s119d, f_lin_float4(s12ac), s12ad, s12a4, s119f, (s1270.w > 0.0199999996));
}
}
bool s14a0 = (s119a == 3);
if (s14a0)
{
(s14a0 = (_uvChi.x == 25.0));
}
bool s149f = s14a0;
if (s149f)
{
bool s14a2 = (s119b == 0);
if ((!s14a2))
{
(s14a2 = (s119b == 4));
}
bool s14a1 = s14a2;
if ((!s14a1))
{
(s14a1 = (s119b == 19));
}
(s149f = s14a1);
}
if (s149f)
{
float4 s12ae = f_grezza(29.0);
int s14a3 = {0};
if ((s119b == 0))
{
(s14a3 = (int_ctor(((s12ae.w * 255.0) + 0.5)) - 1));
}
else
{
(s14a3 = -1);
}
int s12af = s14a3;
if ((s12af < 7))
{
f_calzoniNeve_int(s119d, s126a.xyz, f_lin_float4(s12ae), s12af, s12a4, s119f, s12a8);
}
}
(s119d *= s12a2);
}
}
}
}
if (s119c)
{
float3 s12b0 = vec3_ctor(abs(_uvRest.x), _uvRest.yz);
float s12b1 = length(((s12b0 - float3(0.0579999983, 1.73500001, 0.143000007)) / float3(0.0185000002, 0.0225000009, 0.0205000006)));
float s12b2 = length(((s12b0 - float3(0.0, 1.68799996, 0.192000002)) / float3(0.0260000005, 0.0189999994, 0.0199999996)));
float s12b3 = max((abs((s12b0.x - 0.00899999961)) / 0.00850000046), max((abs((s12b0.y - 1.58299994)) / 0.0260000005), ((0.167999998 - s12b0.z) / 0.00100000005)));
bool s14a4 = (s12b1 < 1.0);
if ((!s14a4))
{
(s14a4 = (s12b2 < 1.0));
}
if (s14a4)
{
(s119d = float3(0.0120000001, 0.0120000001, 0.0120000001));
float s14a5 = {0};
if ((s12b1 < 1.0))
{
(s14a5 = 0.0599999987);
}
else
{
(s14a5 = 0.319999993);
}
(sc9a = s14a5);
(sc9f = 0.0);
(sc9d = 0.0);
}
else
{
if ((s12b3 < 1.0))
{
(s119d = f_lin_float4(f_grezza(39.0)));
(sc9a = 0.300000012);
(sc9f = 0.0);
(sc9d = 0.0);
}
}
}
if ((s119a == 5))
{
(sc9f += sfeb);
}
bool s14a6 = s11a3;
if (s14a6)
{
(s14a6 = (_uvCav > -5.0));
}
if (s14a6)
{
float s14a7 = {0};
if ((_uvChi.x > 45.5))
{
(s14a7 = 0.400000006);
}
else
{
(s14a7 = 1.0);
}
float s12b4 = lerp(clamp((((_uvCav * 6.0) + 7.0) / 13.0), 0.0, 1.0), s14a7, _uvCopre.z);
(sc9c *= lerp(0.349999994, 1.0, s12b4));
(s119d *= lerp(0.550000012, 1.0, s12b4));
}
bool s14a8 = s11a3;
if (s14a8)
{
(s14a8 = (s119f > 0.00999999978));
}
if (s14a8)
{
(sc9f += f_cappuccio(s119d, (_uvChi.x - 45.0), (s119b == 15), s119f));
}
bool s14ac = (_uvChi.x >= 15.0);
if (s14ac)
{
(s14ac = (_uvChi.x <= 25.0));
}
bool s14ab = s14ac;
if ((!s14ab))
{
(s14ab = (_uvChi.x == 45.0));
}
bool s14aa = s14ab;
if (s14aa)
{
(s14aa = (s119a < 6));
}
bool s14a9 = s14aa;
if (s14a9)
{
(s14a9 = (s119b != 5));
}
if (s14a9)
{
float s14ad = {0};
if ((_uvChi.x == 25.0))
{
(s14ad = 0.850000024);
}
else
{
(s14ad = 0.800000012);
}
float s12b5 = s14ad;
float s14ae = {0};
if ((s119b == 15))
{
(s14ae = 0.720000029);
}
else
{
(s14ae = s12b5);
}
(sc9a = max(sc9a, s14ae));
}
if ((s119b == 19))
{
float3 s12b6 = (s126f.xyz * (0.879999995 + (0.219999999 * f_onde((s11a0 * 0.5)))));
float s12b7 = abs(_uvRest.x);
float s12b8 = _uvRest.y;
bool s14af = (s119a != 13);
if (s14af)
{
(s14af = (int_ctor(((f_grezza(59.0).x * 255.0) + 0.5)) == 28));
}
if (s14af)
{
(s119d = f_mimeticaGente(s119d, s126e.xyz));
}
bool s14b0 = (s119a == 0);
if (s14b0)
{
(s14b0 = (_uvCav < 1.01999998));
}
if (s14b0)
{
bool s12b9 = (_uvUvp.y > 0.644999981);
bool s14b1 = (_uvRest.z > 0.0);
if (s14b1)
{
(s14b1 = (!s12b9));
}
bool s12ba = s14b1;
float s12bb = ((((s12b7 - 0.209999993) * 0.694999993) - ((s12b8 - 1.42799997) * 0.703000009)) + (_uvRest.z * 0.149000004));
float s14b2 = {0};
if (s12b9)
{
(s14b2 = (0.075000003 - s12bb));
}
else
{
(s14b2 = -1.0);
}
float s12bc = s14b2;
float s14b3 = {0};
if (s12b9)
{
(s14b3 = abs((s12bb - 0.204999998)));
}
else
{
(s14b3 = abs((s12b8 - 1.27499998)));
}
float s12bd = s14b3;
float s12be = max((fwidth(s12bc) * exp2(_uuScarto)), 0.000300000014);
float s12bf = max((fwidth(s12bd) * exp2(_uuScarto)), 0.000300000014);
(s119d = lerp(s119d, (s126e.xyz * (0.899999976 + (0.159999996 * f_onde((s11a0 * 0.0350000001))))), smoothstep((-s12be), s12be, s12bc)));
bool s14b4 = (!s12b9);
if (s14b4)
{
(s14b4 = (s12b8 < 1.24000001));
}
if (s14b4)
{
float s12c0 = (abs((_uvRest.z + 0.00999999978)) - 0.0399999991);
(s119d = lerp(s119d, s126e.xyz, (smoothstep(s12be, (-s12be), s12c0) * step(0.100000001, s12b7))));
}
(s119d = lerp(s119d, s12b6, smoothstep((0.00319999992 + s12be), (0.00319999992 - s12be), abs(s12bc))));
(sc9f += ((0.00079999998 * smoothstep(0.00449999981, 0.00100000005, abs(s12bc))) * s119f));
(s119d = lerp(s119d, s12b6, smoothstep((0.0199999996 + s12bf), (0.0199999996 - s12bf), s12bd)));
float s12c1 = smoothstep((0.00499999989 + s12bf), (0.00499999989 - s12bf), abs((s12bd - 0.0274999999)));
(s119d = lerp(s119d, (float3(0.469999999, 0.5, 0.529999971) * (0.920000017 + (0.159999996 * step(0.5, frac(((s11a0.x + s11a0.y) * 0.5)))))), s12c1));
(sc9a = lerp(sc9a, 0.340000004, s12c1));
(sc99 *= (1.0 - s12c1));
(sc9d *= (1.0 - s12c1));
float s12c2 = abs((s12bd - 0.0170000009));
float s12c3 = (1.0 - smoothstep(0.000349999988, (0.00120000006 + s12bf), s12c2));
float s12c4 = (1.0 - smoothstep(0.000699999975, 0.00300000003, s12bf));
float s12c5 = ((s12c3 * s12c4) * step(0.370000005, frac((s11a0.x / 3.79999995))));
(sc9f += (((0.000520000001 * s12c5) - (0.000300000014 * s12c3)) * s119f));
(s119d = ((s119d * (1.0 - ((0.319999993 * s12c3) * s12c4))) + (s12c5 * float3(0.0850000009, 0.0189999994, 0.0179999992))));
if (s12ba)
{
float2 s12c6 = vec2_ctor((s12b7 - 0.112000003), (s12b8 - 1.21200001));
float2 s12c7 = (abs(s12c6) - float2(0.0460000001, 0.0209999997));
float2 s12c8 = (abs(vec2_ctor((s12b7 - 0.118000001), (s12b8 - 0.904999971))) - float2(0.0520000011, 0.0240000002));
float s12c9 = min(abs(max(s12c7.x, s12c7.y)), abs(max(s12c8.x, s12c8.y)));
float s12ca = min(max(s12c7.x, s12c7.y), max(s12c8.x, s12c8.y));
(s119d *= (1.0 - (0.449999988 * smoothstep(0.00219999999, 0.000600000028, s12c9))));
(sc9f += ((0.00109999999 * smoothstep(0.00100000005, -0.00150000001, s12ca)) * s119f));
(s119d = lerp(s119d, ((s119d * 1.60000002) + 0.0199999996), ((smoothstep(0.000899999985, 0.00039999999, abs((s12ca + 0.00449999981))) * step(0.400000006, frac(((s11a0.x + s11a0.y) / 3.4000001)))) * (1.0 - smoothstep(0.800000012, 2.0, max((fwidth(s11a0.x) * exp2(_uuScarto)), (fwidth(s11a0.y) * exp2(_uuScarto))))))));
float2 s12cb = ((_uvRest.xy - float2(-0.0900000036, 1.352)) / float2(0.0209999997, 0.0299999993));
float s12cc = max(abs(s12cb.x), abs(s12cb.y));
float s12cd = max((fwidth(s12cb.x) * exp2(_uuScarto)), (fwidth(s12cb.y) * exp2(_uuScarto)));
if ((s12cc < 1.10000002))
{
int s12ce = int_ctor(((f_grezza(59.0).w * 255.0) + 0.5));
float3 s12cf = (s126e.xyz * 0.600000024);
float s12d0 = (((s12cb.y - 0.620000005) + (abs(s12cb.x) * 0.419999987)) / -0.340000004);
float s12d1 = (((step(0.0, s12d0) * step(s12d0, float_ctor_int(s12ce))) * step(abs(s12cb.x), 0.680000007)) * smoothstep(0.300000012, 0.200000003, abs((frac(s12d0) - 0.419999987))));
(s12cf = lerp(s12cf, float3(0.74000001, 0.75, 0.769999981), s12d1));
(s12cf = lerp(s12cf, s12b6, smoothstep((0.860000014 - s12cd), 0.860000014, s12cc)));
(s119d = lerp(s119d, s12cf, smoothstep((1.0 + s12cd), (1.0 - s12cd), s12cc)));
(sc9f += ((0.00100000005 * smoothstep(1.04999995, 0.949999988, s12cc)) * s119f));
}
}
bool s14b5 = s12b9;
if (s14b5)
{
(s14b5 = ((((s12b7 - 0.209999993) * 0.703000009) + ((s12b8 - 1.42799997) * 0.694999993)) > 0.0));
}
if (s14b5)
{
float2 s12d2 = f_scritta_int(24, vec2_ctor(((-_uvRest.z) * sign(_uvRest.x)), (-s12bb)), float2(0.0, -0.129999995), 0.519999981);
float s12d3 = smoothstep(0.25, 0.75, s12d2.x);
(s119d = lerp(s119d, float3(0.779999971, 0.790000021, 0.800000012), s12d3));
(s119d = lerp(s119d, s12b6, (smoothstep(0.25, 0.75, s12d2.y) * (1.0 - s12d3))));
}
}
else
{
bool s14b6 = (s119a == 3);
if (s14b6)
{
(s14b6 = (_uvCav < 1.01999998));
}
if (s14b6)
{
float s12d4 = abs((_uvRest.z + 0.0120000001));
float s12d5 = max((fwidth(s12d4) * exp2(_uuScarto)), 0.000300000014);
float s12d6 = (smoothstep(0.0219999999, 0.0, (abs((s12b8 - 0.5)) - 0.0850000009)) * step(0.0, _uvRest.z));
(s119d = lerp(s119d, (s126e.xyz * 0.800000012), (s12d6 * 0.800000012)));
(s119d = lerp(s119d, s12b6, (smoothstep((0.0209999997 + s12d5), (0.0209999997 - s12d5), s12d4) * step(0.129999995, s12b7))));
}
}
bool s14b8 = (s119a == 0);
if ((!s14b8))
{
(s14b8 = (s119a == 3));
}
bool s14b7 = s14b8;
if (s14b7)
{
(s14b7 = (_uvCav < 1.01999998));
}
if (s14b7)
{
f_divisaGente_int(s119d, s119a, max((fwidth(s11a0.x) * exp2(_uuScarto)), (fwidth(s11a0.y) * exp2(_uuScarto))), s119f);
}
}
bool s14bb = (s119a == 0);
if ((!s14bb))
{
(s14bb = (s119a == 1));
}
bool s14ba = s14bb;
if ((!s14ba))
{
(s14ba = (s119a == 3));
}
bool s14b9 = s14ba;
if (s14b9)
{
bool s14bd = (s119b == 0);
if ((!s14bd))
{
(s14bd = (s119b == 15));
}
bool s14bc = s14bd;
if ((!s14bc))
{
(s14bc = (s119b == 19));
}
(s14b9 = s14bc);
}
if (s14b9)
{
int4 s12d7 = ivec4_ctor_float4(((f_grezza(59.0) * 255.0) + 0.5));
if ((s12d7.x > 0))
{
int s12d8 = (s12d7.x - 1);
float2 s12d9 = {0.0, 0.0};
float s12da = step(0.0, _uvRest.z);
float s12db = abs(_uvRest.x);
if ((s119b != 19))
{
if ((s119a < 3))
{
float2 s14be = {0, 0};
if ((s12db > 0.234999999))
{
(s14be = float2(0.0, 0.0));
}
else
{
float2 s14bf = {0, 0};
if ((s12da > 0.5))
{
float s14c0 = {0};
if ((s119b == 15))
{
(s14c0 = 1.37600005);
}
else
{
(s14c0 = 1.35099995);
}
(s14bf = f_scritta_int(s12d8, _uvRest.xy, vec2_ctor(0.0790000036, s14c0), 0.115999997));
}
else
{
float2 s14c1 = {0, 0};
if ((s12d7.y > 0))
{
float2 s14c2 = {0, 0};
if ((s12d7.y > 2))
{
(s14c2 = float2(0.0, 1.36000001));
}
else
{
float2 s14c3 = {0, 0};
if ((s12d7.y > 1))
{
(s14c3 = float2(0.0, 1.20500004));
}
else
{
(s14c3 = float2(0.0, 1.41499996));
}
(s14c2 = s14c3);
}
float s14c4 = {0};
if ((s12d7.y > 2))
{
(s14c4 = 0.400000006);
}
else
{
(s14c4 = 0.239999995);
}
(s14c1 = f_scritta_int(s12d8, vec2_ctor((-_uvRest.x), _uvRest.y), s14c2, s14c4));
}
else
{
(s14c1 = float2(0.0, 0.0));
}
(s14bf = s14c1);
}
(s14be = s14bf);
}
(s12d9 = s14be);
}
else
{
if ((s12da > 0.5))
{
(s12d9 = f_scritta_int(s12d8, vec2_ctor((-_uvRest.y), _uvRest.x), float2(-0.699999988, 0.125), 0.129999995));
}
}
}
else
{
if ((s119a == 0))
{
float2 s14c5 = {0, 0};
if ((s12db > 0.234999999))
{
(s14c5 = float2(0.0, 0.0));
}
else
{
float2 s14c6 = {0, 0};
if ((s12da > 0.5))
{
(s14c6 = f_scritta_int(s12d8, _uvRest.xy, float2(0.0920000002, 1.352), 0.135000005));
}
else
{
(s14c6 = f_scritta_int(s12d8, vec2_ctor((-_uvRest.x), _uvRest.y), float2(0.0, 1.36199999), 0.400000006));
}
(s14c5 = s14c6);
}
(s12d9 = s14c5);
}
}
float s14c7 = {0};
if ((s119a < 2))
{
(s14c7 = smoothstep(0.400000006, 0.600000024, s1269.x));
}
else
{
(s14c7 = 0.0);
}
float s12dc = dot(lerp(s126a.xyz, s126e.xyz, s14c7), float3(0.300000012, 0.550000012, 0.150000006));
float3 s14c8 = {0, 0, 0};
bool s14c9 = (s119b == 19);
if ((!s14c9))
{
(s14c9 = (s12dc < 0.219999999));
}
if (s14c9)
{
(s14c8 = float3(0.800000012, 0.819999993, 0.839999974));
}
else
{
(s14c8 = float3(0.0120000001, 0.0130000003, 0.0160000008));
}
float3 s12dd = s14c8;
float s12de = smoothstep(0.25, 0.75, s12d9.x);
(s119d = lerp(s119d, s12dd, s12de));
float3 s14ca = {0, 0, 0};
if ((s119b == 19))
{
(s14ca = float3(0.5, 0.00999999978, 0.0199999996));
}
else
{
(s14ca = s12dd);
}
(s119d = lerp(s119d, s14ca, (smoothstep(0.25, 0.75, s12d9.y) * (1.0 - s12de))));
(sc9a = lerp(sc9a, 0.419999987, s12de));
(sc99 *= (1.0 - (0.649999976 * s12de)));
(sc9f += ((s12de * 0.000300000014) * s119f));
}
}
if (s11a4)
{
float s12df = clamp(_uvCav, 0.0, 1.0);
float s12e0 = clamp((-_uvCav), 0.0, 1.0);
float s12e1 = dot(s119d, float3(0.300000012, 0.550000012, 0.150000006));
(s119d = lerp(s119d, (max(float3(0.0, 0.0, 0.0), lerp(vec3_ctor(s12e1), s119d, 1.03999996)) * 0.699999988), (s12df * 0.75)));
(s119d = lerp(s119d, ((lerp(vec3_ctor(s12e1), s119d, 0.860000014) * 1.13) + 0.00600000005), (s12e0 * 0.699999988)));
(sc9c *= (1.0 - (0.449999988 * s12df)));
bool s14cb = (s119a == 0);
if ((!s14cb))
{
(s14cb = (s119a == 3));
}
if (s14cb)
{
float2 s14cc = {0, 0};
if ((s119a == 0))
{
(s14cc = float2(57.0, 1222.0));
}
else
{
(s14cc = float2(52.0, -99.0));
}
float2 s12e2 = s14cc;
float s12e3 = min(min(abs((s11a0.y - s12e2.x)), abs(((s11a0.y - s12e2.x) - 5.0))), min(abs((s11a0.y - s12e2.y)), abs(((s11a0.y - s12e2.y) + 5.0))));
float s12e4 = max((fwidth(s11a0.y) * exp2(_uuScarto)), 0.00100000005);
float s12e5 = ((smoothstep((0.75 + (s12e4 * 0.5)), 0.349999994, s12e3) * step(0.360000014, frac((s11a0.x / 3.5999999)))) * (1.0 - smoothstep(0.899999976, 2.20000005, max(s12e4, (fwidth(s11a0.x) * exp2(_uuScarto))))));
(s119d = lerp(s119d, ((s119d * 1.5) + 0.0199999996), (s12e5 * 0.800000012)));
(sc9f -= ((smoothstep(2.4000001, 0.400000006, s12e3) * 0.000349999988) * s119f));
}
if ((_uvCav > 1.04999995))
{
(s119d = lerp(s119d, ((lerp(vec3_ctor(s12e1), s119d, 0.5) * 0.5) + 0.0120000001), smoothstep(1.04999995, 1.12, _uvCav)));
(sc9a = 0.699999988);
}
}
float s12e6 = (1.0 - smoothstep(20.0, 38.0, s119e));
bool s14ce = (s12e6 > 0.00999999978);
if (s14ce)
{
(s14ce = (s119a < 6));
}
bool s14cd = s14ce;
if (s14cd)
{
(s14cd = (s119b != 5));
}
if (s14cd)
{
float s14cf = {0};
if ((s119b == 15))
{
(s14cf = 1.79999995);
}
else
{
float s14d0 = {0};
if ((s119a == 2))
{
(s14d0 = 1.39999998);
}
else
{
(s14d0 = 1.0);
}
(s14cf = s14d0);
}
float s12e7 = f_viva_int(s119a, s14cf);
(sc9f += (s12e7 * s12e6));
float s12e8 = (clamp(((-s12e7) * 170.0), 0.0, 1.0) * s12e6);
(s119d *= (1.0 - (0.300000012 * s12e8)));
(sc9c *= (1.0 - (0.400000006 * s12e8)));
}
bool s14d1 = (s119a < 6);
if (s14d1)
{
(s14d1 = (s119a != 2));
}
if (s14d1)
{
float s12e9 = smoothstep(0.340000004, 0.100000001, _uvRest.y);
(s119d = lerp(s119d, ((s119d * 0.620000005) + float3(0.0500000007, 0.0500000007, 0.0500000007)), (s12e9 * (0.349999994 + (0.400000006 * f_onde((s11a0 * 0.0299999993)))))));
}
}
}
}
}
}
}
}
bool s14d7 = (_uvChi.x > 14.5);
if (s14d7)
{
(s14d7 = (_uvChi.x < 29.5));
}
bool s14d6 = s14d7;
if ((!s14d6))
{
bool s14d8 = (_uvChi.x > 44.5);
if (s14d8)
{
(s14d8 = (_uvChi.x < 49.5));
}
(s14d6 = s14d8);
}
bool s14d5 = s14d6;
if (s14d5)
{
(s14d5 = (sc9b < 0.100000001));
}
bool s14d4 = s14d5;
if (s14d4)
{
bool s14da = (s119a < 6);
if ((!s14da))
{
(s14da = (s119a == 13));
}
bool s14d9 = s14da;
if ((!s14d9))
{
(s14d9 = (s119a == 7));
}
(s14d4 = s14d9);
}
bool s14d3 = s14d4;
if (s14d3)
{
(s14d3 = (s119b != 5));
}
bool s14d2 = s14d3;
if (s14d2)
{
(s14d2 = (s119b != 20));
}
if (s14d2)
{
bool s14db = (s119a == 3);
if ((!s14db))
{
bool s14dc = (s119a == 13);
if (s14dc)
{
(s14dc = (_uvChi.x == 25.0));
}
(s14db = s14dc);
}
bool s12ea = s14db;
float s12eb = (1.0 - smoothstep(20.0, 38.0, s119e));
bool s14dd = s12ea;
if (s14dd)
{
(s14dd = (!s11a4));
}
if (s14dd)
{
float s12ec = clamp(((0.894999981 - _uvRest.y) / 0.800000012), 0.0, 1.0);
float2 s12ed = vec2_ctor(((0.0879999995 + (0.0289999992 * s12ec)) - abs(_uvRest.x)), _uvRest.z);
float s12ee = (0.238999993 + (0.0670000017 * clamp((((s12ed.x / (length(s12ed) + 9.99999975e-05)) * 2.0) - 0.230000004), 0.0, 1.0)));
float s12ef = max((fwidth(_uvRest.y) * exp2(_uuScarto)), 0.00079999998);
(s119d = lerp(s119d, lerp(float3(0.0289999992, 0.0329999998, 0.0419999994), f_tinta(0.0).xyz, 0.119999997), (smoothstep((s12ee + s12ef), (s12ee - s12ef), _uvRest.y) * smoothstep((0.152999997 - s12ef), (0.152999997 + s12ef), _uvRest.y))));
}
bool s14de = (s12eb > 0.00999999978);
if (s14de)
{
bool s14df = s12ea;
if ((!s14df))
{
bool s14e1 = (s119a < 2);
if (s14e1)
{
(s14e1 = (s119b == 0));
}
bool s14e0 = s14e1;
if (s14e0)
{
(s14e0 = (!s11a4));
}
(s14df = s14e0);
}
(s14de = s14df);
}
if (s14de)
{
float s14e2 = {0};
if (s12ea)
{
float s14e3 = {0};
if (s11a4)
{
(s14e3 = 0.159999996);
}
else
{
float s14e4 = {0};
if ((s119a == 13))
{
(s14e4 = 0.75);
}
else
{
(s14e4 = 1.0);
}
(s14e3 = s14e4);
}
(s14e2 = (f_cadeCalzone(_uvRest) * s14e3));
}
else
{
(s14e2 = f_cadeGiacca(_uvRest));
}
float s12f0 = (s14e2 * s12eb);
float s12f1 = clamp(((-s12f0) * 200.0), 0.0, 1.0);
(sc9f += s12f0);
(s119d *= ((1.0 - (0.340000004 * s12f1)) + (0.100000001 * clamp((s12f0 * 300.0), 0.0, 1.0))));
(sc9c *= (1.0 - (0.349999994 * s12f1)));
}
bool s14e5 = s11a4;
if (s14e5)
{
(s14e5 = (_uvCav < 1.01999998));
}
if (s14e5)
{
float s12f2 = max(s119d.x, max(s119d.y, s119d.z));
float s12f3 = (1.0 - smoothstep(0.0399999991, 0.25999999, s12f2));
(s119d = ((s119d * (1.0 + ((0.899999976 * s12f3) * max(0.0, (-_uvCav))))) + ((s12f3 * ((0.0299999993 * smoothstep(-0.100000001, -0.75, _uvCav)) - (0.00999999978 * smoothstep(0.100000001, 0.699999988, _uvCav)))) * float3(0.939999998, 0.980000019, 1.08000004))));
(sc9d = lerp(sc9d, max(sc9d, 0.550000012), s12f3));
}
if (s11a2)
{
f_elastico(s119d);
}
(s119d = f_telaVera(s119d));
}
bool s14e6 = (s119b >= 7);
if (s14e6)
{
(s14e6 = (s119b <= 9));
}
if (s14e6)
{
(s119d = lerp(s119d, vec3_ctor(dot(s119d, float3(0.300000012, 0.550000012, 0.150000006))), 0.159999996));
}
bool s14e8 = (_uvBianca > 0.00999999978);
if (s14e8)
{
bool s14e9 = (s119b >= 7);
if (s14e9)
{
(s14e9 = (s119b <= 9));
}
(s14e8 = (!s14e9));
}
bool s14e7 = s14e8;
if (s14e7)
{
bool s14ea = (_uvCopre.x > 0.5);
if (s14ea)
{
bool s14eb = (s119b == 20);
if ((!s14eb))
{
(s14eb = (s119b == 6));
}
(s14ea = s14eb);
}
(s14e7 = (!s14ea));
}
if (s14e7)
{
float3 s12f4 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s12f5 = dot(normalize(_uvNormal), s12f4);
float s12f6 = smoothstep(0.119999997, 0.879999995, s12f5);
float s12f7 = (1.0 - smoothstep(10.0, 34.0, s119e));
float3 s14ec = {0, 0, 0};
bool s14ed = (_uvChi.x > 44.5);
if (s14ed)
{
(s14ed = (_uvChi.x < 49.5));
}
if (s14ed)
{
(s14ec = vec3_ctor((((_uvUvp.x - 0.200000003) / 0.519999981) * 0.620000005), (((_uvUvp.y - 0.0359999985) / 0.209999993) * 0.360000014), 0.0));
}
else
{
(s14ec = _uvRest);
}
float3 s12f8 = s14ec;
float s12f9 = f_grumi(((s12f8 * 30.0) + (_uvChi.y * 7.0)));
float s12fa = f_grumi(((s12f8 * 85.0) + 3.0));
float s14ee = {0};
if ((s12f7 > 0.00999999978))
{
(s14ee = f_grumi((s12f8 * 420.0)));
}
else
{
(s14ee = 0.5);
}
float s12fb = s14ee;
float s12fc = ((((_uvBianca * 1.54999995) * s12f6) - 0.159999996) - (0.800000012 * ((s12f9 * 0.579999983) + (s12fa * 0.419999987))));
float s12fd = smoothstep(-0.0120000001, 0.0850000009, s12fc);
float s14ef = {0};
if ((s12f7 < 0.00999999978))
{
(s14ef = 0.0);
}
else
{
(s14ef = ((max(f_fiocco(((s12f8 * 95.0) + (s12fa * 0.600000024)), ((0.100000001 + (0.419999987 * _uvBianca)) * smoothstep(-0.100000001, 0.75, s12f5))), (0.800000012 * f_fiocco(((s12f8 * 170.0) + s12f9), ((0.0799999982 + (0.400000006 * _uvBianca)) * smoothstep(-0.25, 0.600000024, s12f5))))) * smoothstep(0.0, 0.100000001, _uvBianca)) * s12f7));
}
float s12fe = s14ef;
(s12fd = max(s12fd, (s12fe * 0.899999976)));
if ((s119b == 20))
{
(s12fd *= 0.75);
}
(s119d = lerp(s119d, (float3(0.839999974, 0.88499999, 0.949999988) * (0.930000007 + (0.0900000036 * s12fb))), (s12fd * 0.970000029)));
(sc9f = lerp(sc9f, (((((0.00340000005 * smoothstep(0.0, 0.419999987, s12fc)) + ((0.00109999999 * s12fa) * step(0.0, s12fc))) + (s12fe * 0.000899999985)) + (s12fb * 0.000250000012)) * s12f7), s12fd));
(sc9e = lerp(sc9e, float3(0.5, 0.5, 1.0), s12fd));
(sc9a = lerp(sc9a, 0.860000014, s12fd));
(sc9c = lerp(sc9c, 1.0, s12fd));
(sc9d *= (1.0 - s12fd));
(sc9b *= (1.0 - s12fd));
}
(s119d *= lerp(1.0, sc9c, 0.349999994));
(s1196.xyz = s119d);
(s1196.w = sfed);
float s12ff = clamp(sc9a, 0.0500000007, 1.0);
float s1300 = sc9b;
float s14f0 = {0};
if (gl_FrontFacing)
{
(s14f0 = 1.0);
}
else
{
(s14f0 = -1.0);
}
float s1301 = s14f0;
float3 s1302 = normalize(_uvNormal);
(s1302 *= s1301);
float3 s1303 = s1302;
{
float2 s1304 = ((sc9e.xy * 2.0) - 1.0);
float3x3 s1305 = f_getTangentFrame((-_uvViewPosition), s1302, _uvUvp);
(s1302 = normalize(mul(transpose(s1305), vec3_ctor((s1304 * lerp(1.14999998, 0.800000012, smoothstep(6.0, 20.0, s119e))), sqrt(max(0.0500000007, (1.0 - dot(s1304, s1304))))))));
if ((s119b == 20))
{
if ((!gl_FrontFacing))
{
(s1302 = (-s1302));
}
(s1302 = normalize((s1302 + (((s1305[0] * sfea.x) * 0.899999976) * sfea.z))));
float3 s1306 = s1305[1];
float s1307 = (sfea.y * 0.180000007);
(sfea = normalize(((s1306 + (s1302 * s1307)) + 9.99999975e-06)));
}
if ((sc9f != 0.0))
{
float3 s1308 = ddx((-_uvViewPosition));
float3 s1309 = ddy((-_uvViewPosition));
float3 s130a = cross(s1309, s1302);
float3 s130b = cross(s1302, s1308);
float s130c = dot(s1308, s130a);
float3 s130d = (sign(s130c) * ((ddx(sc9f) * s130a) + (ddy(sc9f) * s130b)));
(s1302 = normalize(((abs(s130c) * s1302) + (clamp(s130d, (-abs(s130c)), abs(s130c)) * 1.0))));
}
}
(s1198 += ((((s1196.xyz * float3(1.0, 0.620000005, 0.319999993)) * _useraLume) * 1.04999995) * (0.550000012 + (0.449999988 * dot(s1302, normalize(mul(transpose(_uviewMatrix), float4(0.349999994, 0.800000012, 0.300000012, 0.0)).xyz))))));
if ((_uuInsieme > 0.5))
{
f_insieme_(s1196.xyz, s12ff, s1300, s1302);
if ((s105e > 0.0))
{
(s1196.w *= (1.0 - s105e));
}
else
{
if ((s105e < 0.0))
{
(s1196.w = max(s1196.w, (((-s105e) * 0.939999998) * (1.0 - smoothstep(20.0, 50.0, _uvFogDepth)))));
}
}
float s14f1 = {0};
if ((max(s1198.x, s1198.y) > 0.899999976))
{
(s14f1 = _uuGiorno.y);
}
else
{
(s14f1 = _uuGiorno.x);
}
(s1198 *= s14f1);
}
_sPhysicalMaterial_0 s130e = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
(s130e._udiffuseColor = s1196.xyz);
(s130e._udiffuseContribution = (s1196.xyz * (1.0 - s1300)));
(s130e._umetalness = s1300);
float3 s130f = max(abs(ddx(s1303)), abs(ddy(s1303)));
float s1310 = max(max(s130f.x, s130f.y), s130f.z);
(s130e._uroughness = max(s12ff, 0.0450000018));
(s130e._uroughness += s1310);
(s130e._uroughness = min(s130e._uroughness, 1.0));
(s130e._uspecularColor = float3(0.0399999991, 0.0399999991, 0.0399999991));
(s130e._uspecularColorBlended = lerp(s130e._uspecularColor, s1196.xyz, s1300));
(s130e._uspecularF90 = 1.0);
float3 s1311 = (-_uvViewPosition);
float3 s1312 = s1302;
float3 s14f2 = {0, 0, 0};
if (_uisOrthographic)
{
(s14f2 = float3(0.0, 0.0, 1.0));
}
else
{
(s14f2 = normalize(_uvViewPosition));
}
float3 s1313 = s14f2;
float3 s1314 = {0.0, 0.0, 0.0};
float s1315 = clamp(dot(s1312, s1313), 0.0, 1.0);
(s130e._udfg = gl_texture2DLod(_udfgLUT, vec2_ctor(s130e._uroughness, s1315), 0.0).xy);
float s1316 = (s130e._udfg.x + s130e._udfg.y);
(s130e._umultiScatteringCompensation = (1.0 + (s130e._uspecularColorBlended * ((1.0 / s1316) - 1.0))));
_sIncidentLight_0 s1317 = {0, 0, 0, 0, 0, 0, 0};
_sDirectionalLight_0 s1318 = {0, 0, 0, 0, 0, 0};
_sDirectionalLightShadow_0 s1319 = {0, 0, 0, 0, 0, 0};
(s1318 = _udirectionalLights[0]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s1318, s1317);
(s1319 = _udirectionalLightShadows[0]);
if (_ureceiveShadow)
{
float2 s131a = abs((_uvDirectionalShadowCoord[0].xy - 0.5));
float s131b = max(s131a.x, s131a.y);
float s131c = _udirectionalLightShadows[1]._ushadowIntensity;
float s14f3 = {0};
if ((s131c > 0.0))
{
(s14f3 = smoothstep(0.270000011, 0.370000005, s131b));
}
else
{
(s14f3 = smoothstep(0.430000007, 0.495000005, s131b));
}
float s131d = s14f3;
float s131e = {1.0};
if ((s131d < 1.0))
{
(s131e = f_getShadow_float4(_udirectionalShadowMap[0], s1319._ushadowMapSize, 1.0, s1319._ushadowBias, s1319._ushadowRadius, _uvDirectionalShadowCoord[0]));
}
bool s14f4 = (s131d > 0.0);
if (s14f4)
{
(s14f4 = (s131c <= 0.0));
}
if (s14f4)
{
(s131e = lerp(s131e, 1.0, s131d));
}
else
{
if ((s131d > 0.0))
{
float2 s131f = abs((_uvDirectionalShadowCoord[1].xy - 0.5));
float s1320 = (1.0 - smoothstep(0.419999987, 0.49000001, max(s131f.x, s131f.y)));
if ((s1320 > 0.0))
{
(s131e = (lerp(s131e, 1.0, s131d) * lerp(1.0, f_getShadow_float4(_udirectionalShadowMap[1], _udirectionalLightShadows[1]._ushadowMapSize, 1.0, _udirectionalLightShadows[1]._ushadowBias, 1.0, _uvDirectionalShadowCoord[1]), (s131d * s1320))));
}
}
}
(s1317._ucolor *= s131e);
}
if ((_uuInsieme > 0.5))
{
(s1317._ucolor *= s1022);
}
f_RE_Direct_Physical__sIncidentLight_0__sPhysicalMaterial_0__sReflectedLight_0(s1317, s1311, s1312, s1313, s1314, s130e, s1197);
(s1318 = _udirectionalLights[1]);
f_getDirectionalLightInfo__sDirectionalLight_0__sIncidentLight_0(s1318, s1317);
(s1319 = _udirectionalLightShadows[1]);
if ((_uuInsieme > 0.5))
{
(s1317._ucolor *= s1022);
}
float3 s1321 = f_getAmbientLightIrradiance(_uambientLightColor);
if ((_uuInsieme > 0.5))
{
float3 s1322 = normalize(mul(s1312, transpose(mat3_ctor(_uviewMatrix))));
(s1321 = (f_luceCielo(s1322, s1022) * s1021));
bool s14f5 = (_uuGiorno.w > 0.00999999978);
if ((!s14f5))
{
(s14f5 = (_uuLumi[0].w > 0.0));
}
if (s14f5)
{
float3 s1323 = (_ucameraPosition + _uvFoschiaDir);
(s1321 += ((f_luceCase(s1323, s1322) * _uuGiorno.w) + f_luceLumi(s1323, s1322)));
}
}
(s1321 += f_getHemisphereLightIrradiance__sHemisphereLight_0(_uhemisphereLights[0], s1312));
float3 s1324 = s1312;
float3 s1325 = f_getIndirectLightRadiance(reflect((-s1313), s1324), s1324, s130e._uroughness);
float3 s1326 = {0.0, 0.0, 0.0};
if ((_uuInsieme < 0.5))
{
(s1321 += f_getIBLIrradiance(s1312));
}
float3 s1327 = {0, 0, 0};
bool s14f6 = (_uuInsieme > 0.5);
if (s14f6)
{
(s14f6 = (s130e._uroughness > 0.620000005));
}
if (s14f6)
{
(s1327 = ((f_luceCielo(normalize(mul(lerp(reflect((-s1313), s1312), s1312, (s130e._uroughness * s130e._uroughness)), transpose(mat3_ctor(_uviewMatrix)))), s1022) * 0.318309873) * _uenvMapIntensity));
}
else
{
(s1327 = f_getIBLRadiance(s1313, s1312, s130e._uroughness));
}
if ((_uuInsieme > 0.5))
{
(s1327 *= (s1021 * (0.449999988 + (0.550000012 * s1022))));
}
(s1325 += s1327);
f_RE_IndirectDiffuse_Physical__sPhysicalMaterial_0__sReflectedLight_0(s1321, s1311, s1312, s1313, s1314, s130e, s1197);
f_RE_IndirectSpecular_Physical__sPhysicalMaterial_0__sReflectedLight_0(s1325, s1326, s1311, s1312, s1313, s1314, s130e, s1197);
f_luceStoffa__sReflectedLight_0(s1197, s1302, _uvViewPosition, sc99, s12ff, sc9d);
(s1197._uindirectDiffuse *= sc9c);
(s1197._uindirectSpecular *= (sc9c * sc9c));
bool s14f9 = (s119b == 8);
if (s14f9)
{
(s14f9 = (_uvUvp.x > 0.200000003));
}
bool s14f8 = s14f9;
if (s14f8)
{
(s14f8 = (_uvUvp.y > 0.870000005));
}
bool s14f7 = s14f8;
if (s14f7)
{
(s14f7 = (s119e < 5.0));
}
if (s14f7)
{
float3 s1328 = normalize(_uvViewPosition);
float s1329 = dot(s1302, normalize((s1328 + float3(-0.360000014, 0.340000004, 0.819999993))));
float s132a = dot(s1302, normalize((s1328 + float3(0.180000007, -0.349999994, 0.910000026))));
float s132b = ((1.0 - smoothstep(1.79999995, 5.0, s119e)) * (1.0 - smoothstep(0.239999995, 0.449999988, _uvCav)));
float s132c = clamp((dot((s1197._uindirectDiffuse + s1197._udirectDiffuse), float3(0.333000004, 0.333000004, 0.333000004)) / max(0.00300000003, dot(s1196.xyz, float3(0.333000004, 0.333000004, 0.333000004)))), 0.0, 1.39999998);
(s1197._uindirectSpecular += ((s132b * s132c) * ((float3(0.980000019, 1.05999994, 1.13) * smoothstep(0.997600019, 0.999499977, s1329)) + (float3(0.0670000017, 0.0769999996, 0.0909999982) * smoothstep(0.987999976, 0.999000013, s132a)))));
}
bool s14fa = (s119b == 20);
if (s14fa)
{
(s14fa = (sfec > 0.0));
}
if (s14fa)
{
float3 s132d = normalize(_uvViewPosition);
float3 s132e = normalize((_udirectionalLights[0]._udirection + s132d));
float s132f = clamp((dot(s1197._udirectDiffuse, float3(0.330000013, 0.330000013, 0.330000013)) / max(9.99999975e-05, (dot((s1196.xyz * _udirectionalLights[0]._ucolor), float3(0.330000013, 0.330000013, 0.330000013)) * 0.318309873))), 0.0, 1.0);
float s1330 = dot(sfea, s132e);
float s1331 = dot(normalize((sfea - (s1302 * 0.159999996))), s132e);
(s1197._udirectSpecular *= 0.349999994);
(s1197._udirectSpecular += (((_udirectionalLights[0]._ucolor * sfec) * s132f) * ((0.0399999991 * pow(max(0.0, (1.0 - (s1330 * s1330))), 46.0)) + (((s1196.xyz + 0.00600000005) * 0.600000024) * pow(max(0.0, (1.0 - (s1331 * s1331))), 12.0)))));
float3 s1332 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1333 = dot(sfea, normalize((s1332 + s132d)));
float s1514 = max(0.0, (1.0 - (s1333 * s1333)));
(s1197._uindirectSpecular += (((((sfec * sc9c) * s1197._uindirectDiffuse) / (s1196.xyz + 0.00400000019)) * 0.0130000003) * ((((((((s1514 * s1514) * s1514) * s1514) * s1514) * s1514) * s1514) * s1514) * s1514)));
}
{
float3 s1334 = normalize(mul(transpose(_uviewMatrix), float4(0.0, 1.0, 0.0, 0.0)).xyz);
float s1335 = max(0.0, dot(_udirectionalLights[0]._udirection, s1334));
float s1336 = (0.5 - (0.5 * dot(s1302, s1334)));
bool s14fb = (s119b >= 7);
if (s14fb)
{
(s14fb = (s119b <= 9));
}
bool s1337 = s14fb;
float s14fc = {0};
if (s1337)
{
(s14fc = 0.949999988);
}
else
{
(s14fc = 0.25999999);
}
(s1197._uindirectDiffuse += (((((((s1196.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.860000014, 0.850000024, 0.839999974)) * s1335) * s1336) * s14fc) * lerp(1.0, sc9c, 0.600000024)));
if ((sca0 > 0.00999999978))
{
(s1197._udirectDiffuse *= (1.0 - (0.400000006 * sca0)));
(s1197._uindirectDiffuse = (lerp(s1197._uindirectDiffuse, (vec3_ctor(dot(s1197._uindirectDiffuse, float3(0.333000004, 0.333000004, 0.333000004))) * float3(1.08000004, 1.0, 0.879999995)), (0.699999988 * sca0)) + (((((s1196.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * float3(0.170000002, 0.144999996, 0.115000002)) * sca0) * max(0.0, s1335))));
}
if (s1337)
{
float s1338 = dot(s1302, _udirectionalLights[0]._udirection);
float s14fd = {0};
if ((s119b == 7))
{
(s14fd = 1.0);
}
else
{
float s14fe = {0};
if ((s119b == 8))
{
(s14fe = smoothstep(1.57000005, 1.49000001, _uvRest.y));
}
else
{
(s14fe = 0.0);
}
(s14fd = s14fe);
}
(s1197._udirectDiffuse += ((((((s1196.xyz * 0.318309873) * _udirectionalLights[0]._ucolor) * lerp(float3(0.300000012, 0.075000003, 0.0350000001), float3(0.104999997, 0.0359999985, 0.0199999996), s14fd)) * smoothstep(-0.319999993, 0.0199999996, s1338)) * smoothstep(0.550000012, 0.0799999982, s1338)) * sc9c));
}
}
{
float s1515 = (1.0 - clamp(dot(s1302, normalize(_uvViewPosition)), 0.0, 1.0));
float s1339 = ((s1515 * s1515) * s1515);
(s1197._uindirectDiffuse *= (1.0 + ((((1.0 - sc99) * sc9d) * s1339) * 1.60000002)));
bool s14ff = (s119b >= 7);
if (s14ff)
{
(s14ff = (s119b <= 9));
}
if (s14ff)
{
float s1500 = {0};
if ((s119b == 7))
{
(s1500 = 0.800000012);
}
else
{
(s1500 = 2.0);
}
(s1197._udirectDiffuse += (((s1196.xyz * float3(0.100000001, 0.0250000004, 0.0120000001)) * s1339) * s1500));
}
}
float3 s133a = (s1197._udirectDiffuse + s1197._uindirectDiffuse);
float3 s133b = (s1197._udirectSpecular + s1197._uindirectSpecular);
float3 s133c = ((s133a + s133b) + s1198);
(out_pc_fragColor = vec4_ctor(s133c, s1196.w));
if ((_uuInsieme > 0.5))
{
(out_pc_fragColor.xyz = f_aria_(out_pc_fragColor.xyz));
}
if ((_uuLineare < 0.5))
{
(out_pc_fragColor.xyz = f_toneMapping(out_pc_fragColor.xyz));
}
if ((_uuLineare < 0.5))
{
(out_pc_fragColor = f_linearToOutputTexel_float4(out_pc_fragColor));
}
float s133d = (1.0 - exp(((((-_ufogDensity) * _ufogDensity) * _uvFogDepth) * _uvFogDepth)));
if ((_uuInsieme < 0.5))
{
(out_pc_fragColor.xyz = lerp(out_pc_fragColor.xyz, _ufogColor, s133d));
}
return generateOutput();
}

// INITIAL HLSL END



// FRAGMENT SHADER END
